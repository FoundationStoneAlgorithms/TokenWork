import { validateSubmission } from "../../../lib/research/validation.ts";
import { saveSubmission } from "../../../lib/research/store.ts";

const MAX_BODY_BYTES = 64 * 1024;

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
  try {
    await saveSubmission(result.row);
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "Not sent. Please try again." }, { status: 503 });
  }
}
