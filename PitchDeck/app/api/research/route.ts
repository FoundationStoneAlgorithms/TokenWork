import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { validateSubmission } from "../../../lib/research/validation.ts";
import { checkSubmissionRateLimit, saveSubmission } from "../../../lib/research/store.ts";

const MAX_BODY_BYTES = 64 * 1024;

function getClientIp(request: Request): string | null {
  const forwardedIp = request.headers.get("x-real-ip")?.split(",")[0].trim();
  if (forwardedIp && isIP(forwardedIp)) return forwardedIp;
  return process.env.NODE_ENV === "production" ? null : "local";
}

async function readBody(request: Request): Promise<unknown> {
  if (!request.body) throw new Error("Missing body");
  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let bytes = 0;
  let text = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > MAX_BODY_BYTES) {
        void reader.cancel().catch(() => {});
        throw new Error("Body too large");
      }
      text += decoder.decode(value, { stream: true });
    }
    return JSON.parse(text + decoder.decode());
  } finally {
    reader.releaseLock();
  }
}

export async function POST(request: Request): Promise<Response> {
  const badRequest = () => Response.json({ error: "Please check your submission." }, { status: 400 });
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return badRequest();
  }
  let input: unknown;
  try {
    input = await readBody(request);
  } catch {
    return badRequest();
  }
  const result = validateSubmission(input);
  if (result.status === "invalid") return badRequest();
  if (result.status === "dropped") return Response.json({ ok: true });
  const clientIp = getClientIp(request);
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!clientIp || !secret) {
    return Response.json({ error: "Not sent. Please try again." }, { status: 503 });
  }
  try {
    const ipHash = createHmac("sha256", secret).update(clientIp).digest("hex");
    const allowed = await checkSubmissionRateLimit(ipHash);
    if (!allowed) {
      return Response.json(
        { error: "Too many submissions. Please try again later." },
        { status: 429, headers: { "Retry-After": "900" } },
      );
    }
    await saveSubmission(result.row);
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "Not sent. Please try again." }, { status: 503 });
  }
}
