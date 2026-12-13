import type { SubmissionRow } from "./validation.ts";

export async function saveSubmission(row: SubmissionRow): Promise<void> {
  const base = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!base || !key) throw new Error("Research storage is not configured");
  const url = new URL("/rest/v1/research_submissions", base);
  if (url.protocol !== "https:") throw new Error("Research storage requires HTTPS");
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    apikey: key,
    Prefer: "return=minimal",
  };
  // Legacy service-role JWTs need Authorization; new secret keys are not JWTs.
  if (!key.startsWith("sb_secret_")) headers.Authorization = `Bearer ${key}`;
  const response = await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(row),
    signal: AbortSignal.timeout(10000),
    redirect: "error",
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Research storage is unavailable");
}
