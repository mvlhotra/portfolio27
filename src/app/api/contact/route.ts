import { rateLimited } from "@/lib/contact/rate-limit";
import { fields, parseContact, singleLine, type Contact, type Errors } from "@/lib/contact/validation";

// Enough for the maximum fields even with percent-encoded UTF-8.
const maxBytes = 64 * 1024;

type BodyResult =
  | { ok: true; data: Record<string, unknown> }
  | { ok: false; status: 400 | 413 };

async function readBody(request: Request, native: boolean): Promise<BodyResult> {
  if (Number(request.headers.get("content-length")) > maxBytes) {
    await request.body?.cancel().catch(() => {});
    return { ok: false, status: 413 };
  }
  const reader = request.body?.getReader();
  if (!reader) return { ok: false, status: 400 };

  const decoder = new TextDecoder("utf-8", { fatal: true });
  let bytes = 0;
  let body = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > maxBytes) {
        await reader.cancel();
        return { ok: false, status: 413 };
      }
      body += decoder.decode(value, { stream: true });
    }
    body += decoder.decode();
    if (native) {
      const values = Object.fromEntries(new URLSearchParams(body));
      // Native forms serialize textarea line breaks as CRLF.
      if (values.message) values.message = values.message.replace(/\r\n/g, "\n");
      return { ok: true, data: values };
    }
    const input: unknown = JSON.parse(body);
    if (!input || typeof input !== "object" || Array.isArray(input)) {
      return { ok: false, status: 400 };
    }
    return { ok: true, data: input as Record<string, unknown> };
  } catch {
    return { ok: false, status: 400 };
  }
}

async function send({ name, email, message }: Contact) {
  const key = process.env.RESEND_API_KEY?.trim();
  const from = singleLine(process.env.CONTACT_FROM_EMAIL ?? "");
  const to = singleLine(process.env.CONTACT_TO_EMAIL ?? "");
  if (!key || !from || !to) {
    console.error("contact_config_missing");
    return false;
  }

  const signal = AbortSignal.timeout(10_000);
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: singleLine(email),
        subject: `Contact: ${singleLine(name)}`,
        text: `${name} <${email}>\n\n${message}`,
      }),
      redirect: "error",
      signal,
    });
    if (!response.ok) {
      await response.body?.cancel().catch(() => {});
      console.error("contact_provider_rejected");
      return false;
    }
    if ((await response.json())?.id) return true;
    console.error("contact_provider_rejected");
  } catch {
    console.error(signal.aborted ? "contact_timeout" : "contact_provider_error");
  }
  return false;
}

export async function POST(request: Request) {
  const type = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  const native = type === "application/x-www-form-urlencoded";

  function respond(status: number, errors?: Errors) {
    if (native) {
      // Post/Redirect/Get keeps form data out of URLs and refreshes safe.
      const first = fields.find((field) => errors?.[field]);
      let outcome = status === 200 ? "sent" : status === 429 ? "limited" : "failed";
      if (first) outcome = first === "message" && errors?.message === "too_long" ? "long" : first;
      return new Response(null, {
        status: 303,
        headers: { Location: `/contact/result/${outcome}`, "Cache-Control": "no-store" },
      });
    }
    return Response.json(errors ? { errors } : { ok: status === 200 }, { status });
  }

  if (!native && type !== "application/json") return respond(415);
  const parsed = await readBody(request, native);
  if (!parsed.ok) return parsed.status === 413 ? respond(413) : respond(400, {});
  const input = parsed.data;
  if (input.website) return respond(200);
  const { data, errors } = parseContact(input);
  if (Object.keys(errors).length) return respond(400, errors);
  if (rateLimited(request)) return respond(429);
  return respond((await send(data)) ? 200 : 502);
}
