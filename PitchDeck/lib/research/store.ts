import type { SubmissionRow } from "./validation.ts";

async function postToSupabase(
  resource: string,
  body: unknown,
  prefer?: string,
): Promise<Response> {
  const base = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!base || !key) throw new Error("Research storage is not configured");
  const url = new URL(`/rest/v1/${resource}`, base);
  if (url.protocol !== "https:") throw new Error("Research storage requires HTTPS");
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    apikey: key,
  };
  if (prefer) headers.Prefer = prefer;
  // Legacy service-role JWTs need Authorization; new secret keys are not JWTs.
  if (!key.startsWith("sb_secret_")) headers.Authorization = `Bearer ${key}`;
  const response = await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10000),
    redirect: "error",
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Research storage is unavailable");
  return response;
}

export async function checkSubmissionRateLimit(ipHash: string): Promise<boolean> {
  const response = await postToSupabase(
    "rpc/check_research_submission_rate_limit",
    { p_ip_hash: ipHash },
  );
  const allowed: unknown = await response.json();
  if (typeof allowed !== "boolean") throw new Error("Research rate limit response is invalid");
  return allowed;
}

export async function saveSubmission(row: SubmissionRow): Promise<void> {
  await postToSupabase("research_submissions", row, "return=minimal");
}
