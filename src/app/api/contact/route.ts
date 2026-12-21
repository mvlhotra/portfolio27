import { fields, parseContact, singleLine, type Contact, type Errors } from "@/lib/contact/validation";

// Enough for the maximum fields even with percent-encoded UTF-8.
const maxBytes = 64 * 1024;

async function readBody(request: Request, native: boolean) {
  if (Number(request.headers.get("content-length")) > maxBytes) return null;
  const reader = request.body?.getReader();
  if (!reader) return null;

  const decoder = new TextDecoder("utf-8", { fatal: true });
  let bytes = 0;
  let body = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > maxBytes) {
      await reader.cancel();
      return null;
    }
    body += decoder.decode(value, { stream: true });
  }
  body += decoder.decode();
  if (native) {
    const values = Object.fromEntries(new URLSearchParams(body));
    // Native forms serialize textarea line breaks as CRLF.
    if (values.message) values.message = values.message.replace(/\r\n/g, "\n");
    return values;
  }
  const input: unknown = JSON.parse(body);
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  return input as Record<string, unknown>;
}

// Per warm instance. Entries are ordered by the start of their fixed window.
const attempts = new Map<string, { count: number; expires: number }>();
function rateLimited(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const now = Date.now();
  for (const [key, entry] of attempts) {
    if (entry.expires > now) break;
    attempts.delete(key);
  }
  const entry = attempts.get(ip);
  if (entry) return ++entry.count > 5;
  if (attempts.size >= 4096) return true;
  attempts.set(ip, { count: 1, expires: now + 5 * 60_000 });
  return false;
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
        reply_to: email,
        subject: `Contact: ${name}`,
        text: `${name} <${email}>\n\n${message}`,
      }),
      redirect: "error",
      signal,
    });
    if (response.ok && (await response.json())?.id) return true;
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
  const input = await readBody(request, native).catch(() => null);
  if (!input) return respond(400, {});
  if (input.website) return respond(200);
  const { data, errors } = parseContact(input);
  if (Object.keys(errors).length) return respond(400, errors);
  if (rateLimited(request)) return respond(429);
  return respond((await send(data)) ? 200 : 502);
}
