import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { POST } from "./route.ts";

const originalFetch = globalThis.fetch;
const originalUrl = process.env.SUPABASE_URL;
const originalKey = process.env.SUPABASE_SECRET_KEY;
const originalNodeEnv = process.env.NODE_ENV;
afterEach(() => {
  globalThis.fetch = originalFetch;
  if (originalUrl === undefined) delete process.env.SUPABASE_URL;
  else process.env.SUPABASE_URL = originalUrl;
  if (originalKey === undefined) delete process.env.SUPABASE_SECRET_KEY;
  else process.env.SUPABASE_SECRET_KEY = originalKey;
  if (originalNodeEnv === undefined) Reflect.deleteProperty(process.env, "NODE_ENV");
  else Reflect.set(process.env, "NODE_ENV", originalNodeEnv);
});

const valid = {
  audience: "founders",
  answers: {
    consent: ["I consent"],
    sector: "Agriculture and agro-processing",
    operating_region: "Eastern",
    financing_need_band: "UGX 100m to under 500m",
  },
  website: "",
};
function request(
  body: unknown = valid,
  headers: HeadersInit = { "Content-Type": "application/json", "x-real-ip": "203.0.113.10" },
) {
  return new Request("http://localhost/api/research", {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });
}
function configure() {
  process.env.SUPABASE_URL = "https://research.example.test";
  process.env.SUPABASE_SECRET_KEY = "sb_secret_synthetic_test_key";
}

test("rejects invalid input without contacting the store", async () => {
  let calls = 0;
  globalThis.fetch = async () => { calls++; return new Response(null, { status: 201 }); };
  for (const input of [{}, { ...valid, answers: {} },
    { ...valid, answers: { ...valid.answers, unexpected: "value" } },
    { ...valid, answers: { ...valid.answers, pilot_readiness: 6 } },
    { ...valid, instrument_version: 1 }]) {
    assert.equal((await POST(request(input))).status, 400);
  }
  assert.equal(calls, 0);
});

test("rejects malformed JSON and non-JSON content", async () => {
  for (const headers of [{ "Content-Type": "application/json" }, { "Content-Type": "text/plain" }]) {
    assert.equal((await POST(new Request("http://localhost/api/research", {
      method: "POST", headers, body: "{",
    }))).status, 400);
  }
});

test("enforces the actual byte limit even without or with a false Content-Length", async () => {
  for (const contentLength of [undefined, "1"]) {
    const headers = new Headers({ "Content-Type": "application/json" });
    if (contentLength) headers.set("Content-Length", contentLength);
    const body = JSON.stringify({ ...valid, website: "é".repeat(33000) });
    const response = await POST(new Request("http://localhost/api/research", { method: "POST", headers, body }));
    assert.equal(response.status, 400);
  }
});

test("accepts exactly 64 KB but rejects one byte more", async () => {
  const prefix = JSON.stringify({ website: "x" });
  for (const [size, status] of [[65536, 200], [65537, 400]]) {
    const body = prefix + " ".repeat(size - prefix.length);
    assert.equal((await POST(new Request("http://localhost/api/research", {
      method: "POST", headers: { "Content-Type": "application/json" }, body,
    }))).status, status);
  }
});

test("drops a honeypot with the same success response and no insert", async () => {
  let calls = 0;
  globalThis.fetch = async () => { calls++; return new Response(null, { status: 201 }); };
  const response = await POST(request({ website: "spam" }));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true });
  assert.equal(calls, 0);
});

test("inserts one row with separate contact data using the server secret", async () => {
  configure();
  const writes: { url: string; init: RequestInit | undefined }[] = [];
  globalThis.fetch = async (url, init) => {
    writes.push({ url: String(url), init });
    if (String(url).endsWith("/rpc/check_research_submission_rate_limit")) {
      return Response.json(true);
    }
    return new Response(null, { status: 201 });
  };
  const response = await POST(request({ ...valid, answers: {
    ...valid.answers, email: "synthetic@example.org", follow_up: "Yes",
  } }));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true });
  assert.equal(writes.length, 2);
  assert.equal(writes[0].url, "https://research.example.test/rest/v1/rpc/check_research_submission_rate_limit");
  const rateLimitRequest = writes[0].init!;
  assert.equal(rateLimitRequest.method, "POST");
  const rateLimitBody = JSON.parse(String(rateLimitRequest.body));
  assert.match(rateLimitBody.p_ip_hash, /^[a-f0-9]{64}$/);
  assert.equal(JSON.stringify(rateLimitBody).includes("203.0.113.10"), false);
  assert.equal(writes[1].url, "https://research.example.test/rest/v1/research_submissions");
  const init = writes[1].init!;
  assert.equal(init.method, "POST");
  const headers = new Headers(init.headers);
  assert.equal(headers.get("apikey"), "sb_secret_synthetic_test_key");
  assert.equal(headers.get("Prefer"), "return=minimal");
  assert.equal(headers.has("Authorization"), false);
  assert.equal(init.redirect, "error");
  assert.ok(init.signal instanceof AbortSignal);
  assert.deepEqual(JSON.parse(String(init.body)), {
    instrument_version: 2,
    audience: "founders", respondent_code: "", quote_allowed: false,
    answers: { ...valid.answers, follow_up: "Yes" },
    contact: { email: "synthetic@example.org" },
  });
});

test("fails closed without a valid trusted IP in production", async () => {
  configure();
  Reflect.set(process.env, "NODE_ENV", "production");
  let calls = 0;
  globalThis.fetch = async () => {
    calls++;
    return Response.json(true);
  };

  for (const headers of [
    new Headers({ "Content-Type": "application/json", "x-forwarded-for": "203.0.113.99" }),
    new Headers({
      "Content-Type": "application/json",
      "x-real-ip": "not-an-ip",
      "x-forwarded-for": "203.0.113.99",
    }),
  ]) {
    const response = await POST(request(valid, headers));
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), { error: "Not sent. Please try again." });
  }
  assert.equal(calls, 0);
});

test("rejects submissions above the server-side rate limit without inserting them", async () => {
  configure();
  const writes: string[] = [];
  globalThis.fetch = async (url) => {
    writes.push(String(url));
    return Response.json(false);
  };
  const response = await POST(request());
  assert.equal(response.status, 429);
  assert.deepEqual(await response.json(), { error: "Too many submissions. Please try again later." });
  assert.deepEqual(writes, ["https://research.example.test/rest/v1/rpc/check_research_submission_rate_limit"]);
});

test("missing configuration fails closed without making a network request", async () => {
  delete process.env.SUPABASE_URL;
  delete process.env.SUPABASE_SECRET_KEY;
  let calls = 0;
  globalThis.fetch = async () => { calls++; throw new Error("unexpected fetch"); };
  const response = await POST(request());
  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), { error: "Not sent. Please try again." });
  assert.equal(calls, 0);
});

test("store failures and timeouts return no internal details", async () => {
  configure();
  for (const failure of ["http", "network", "timeout"]) {
    globalThis.fetch = async () => {
      if (failure === "http") return new Response("private store details", { status: 403 });
      throw new Error(`private ${failure} details`);
    };
    const response = await POST(request());
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), { error: "Not sent. Please try again." });
  }
});

test("refuses a non-HTTPS store URL", async () => {
  configure();
  process.env.SUPABASE_URL = "http://research.example.test";
  let calls = 0;
  globalThis.fetch = async () => { calls++; return new Response(null, { status: 201 }); };
  assert.equal((await POST(request())).status, 503);
  assert.equal(calls, 0);
});
