import { expect, test } from "@playwright/test";
import { mock } from "node:test";
import { POST } from "../src/app/api/contact/route";

const visitor = { name: "Test", email: "visitor@example.test", message: "Line 1\nLine 2" };
const config = {
  RESEND_API_KEY: "test-only",
  CONTACT_FROM_EMAIL: "from@example.test",
  CONTACT_TO_EMAIL: "inbox@example.test",
};
const original = { ...process.env };
let connection = 0;
const calls: RequestInit[] = [];
const logs: unknown[][] = [];
let provider: typeof fetch;

test.beforeEach(() => {
  connection++;
  Object.assign(process.env, config);
  calls.length = logs.length = 0;
  provider = async () => Response.json({ id: "accepted" });
  mock.method(globalThis, "fetch", (url: string, init: RequestInit) => {
    calls.push(init);
    return provider(url, init);
  });
  mock.method(console, "error", (...args: unknown[]) => logs.push(args));
});

test.afterEach(() => {
  mock.restoreAll();
  for (const key of Object.keys(config)) {
    if (original[key] === undefined) delete process.env[key];
    else process.env[key] = original[key];
  }
});

async function post(body: unknown, status: number, response: unknown, ip = connection) {
  const result = await POST(new Request("http://localhost/api/contact", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": `192.0.2.${ip}` },
    body: typeof body === "string" ? body : JSON.stringify(body),
  }));
  expect(result.status).toBe(status);
  const text = await result.text();
  for (const secret of [...Object.values(config), process.env.PRIVACY_EMAIL, "provider detail"]) {
    if (secret) expect(text.toLowerCase().includes(secret.toLowerCase())).toBe(false);
  }
  expect(JSON.parse(text)).toEqual(response);
}

test("sends once to Resend, strips header line breaks and preserves plain text", async () => {
  let endpoint;
  provider = async (url) => {
    endpoint = url;
    return Response.json({ id: "accepted" });
  };
  await post({
    name: " Te\r\nst ",
    email: " visi\ntor@example.test ",
    message: "  Line 1\nLine 2  ",
  }, 200, { ok: true });
  expect(endpoint).toBe("https://api.resend.com/emails");
  expect(calls).toHaveLength(1);
  expect(calls[0].method).toBe("POST");
  const headers = new Headers(calls[0].headers);
  expect(headers.get("authorization")).toBe(`Bearer ${config.RESEND_API_KEY}`);
  expect(headers.get("content-type")).toBe("application/json");
  expect(JSON.parse(String(calls[0].body))).toEqual({
    from: config.CONTACT_FROM_EMAIL,
    to: [config.CONTACT_TO_EMAIL],
    reply_to: visitor.email,
    subject: "Contact: Test",
    text: `Test <${visitor.email}>\n\n${visitor.message}`,
  });
});

test("reports field codes, rejects non-strings and accepts the trimmed limits", async () => {
  await post({ name: " ", email: "", message: "\t" }, 400, {
    errors: { name: "required", email: "required", message: "required" },
  });
  for (const email of ["bad", "a@b", "a@b.c", "a,b@example.test", "a@example.test\r\nBcc:other@example.test"]) {
    await post({ ...visitor, email }, 400, { errors: { email: "invalid" } });
  }
  const max = { name: "a".repeat(100), email: "a".repeat(241) + "@example.test", message: "a".repeat(5000) };
  for (const [field, value] of Object.entries(max)) {
    await post({ ...visitor, [field]: [] }, 400, { errors: { [field]: "invalid" } });
    await post({ ...visitor, [field]: value + "a" }, 400, { errors: { [field]: "too_long" } });
  }
  expect(calls).toHaveLength(0);
  await post({ ...max, message: " " + max.message + " " }, 200, { ok: true });
  expect(calls).toHaveLength(1);
});

test("limits actual body bytes without trusting Content-Length and handles malformed JSON", async () => {
  await post({ ...visitor, extra: "界".repeat(24_000) }, 400, { errors: {} });
  await post("{", 400, { errors: {} });
  await post(null, 400, { errors: {} });
  expect(calls).toHaveLength(0);
});

test("honeypot succeeds silently before validation", async () => {
  await post({ website: "filled" }, 200, { ok: true });
  await post({ ...visitor, website: "filled" }, 200, { ok: true });
  expect(calls).toHaveLength(0);
});

test("missing configuration, provider errors and unreadable replies fail privately", async () => {
  delete process.env.RESEND_API_KEY;
  await post(visitor, 502, { ok: false });
  expect(calls).toHaveLength(0);
  Object.assign(process.env, config);
  provider = async () => Response.json({ message: "provider detail" }, { status: 403 });
  await post(visitor, 502, { ok: false });
  provider = async () => { throw new Error("provider detail"); };
  await post(visitor, 502, { ok: false });
  provider = async () => new Response("provider detail");
  await post(visitor, 502, { ok: false });
  expect(logs).toEqual([
    ["contact_config_missing"], ["contact_provider_rejected"],
    ["contact_provider_error"], ["contact_provider_error"],
  ]);
});

test("aborts Resend before the client deadline and returns 502", async () => {
  const timeout = AbortSignal.timeout;
  let deadline;
  mock.method(AbortSignal, "timeout", (ms: number) => {
    deadline = ms;
    return timeout(5);
  });
  provider = (_, init) => new Promise((_, reject) => {
    init?.signal?.addEventListener("abort", () => reject(new Error("provider detail")));
  });
  await post(visitor, 502, { ok: false });
  expect(deadline).toBe(10_000);
  expect(logs).toEqual([["contact_timeout"]]);
});

test("limits attempts per connection and expires the window", async () => {
  const now = Date.now();
  for (let i = 0; i < 5; ++i) await post(visitor, 200, { ok: true });
  await post(visitor, 429, { ok: false });
  expect(calls).toHaveLength(5);
  await post(visitor, 200, { ok: true }, 200);
  mock.method(Date, "now", () => now + 301_000);
  await post(visitor, 200, { ok: true });
  expect(calls).toHaveLength(7);
});

test("production route rejects GET and accepts JSON without exposing settings", async ({ request }) => {
  expect((await request.get("/api/contact")).status()).toBe(405);
  const response = await request.post("/api/contact", { data: { website: "filled" } });
  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({ ok: true });
});

test("native posts return only an outcome code for delivery, rejection and throttling", async () => {
  async function native(outcome: string, values = visitor) {
    const result = await POST(new Request("http://localhost/api/contact", {
      method: "POST",
      headers: { "x-forwarded-for": `192.0.2.${connection}` },
      body: new URLSearchParams(values),
    }));
    expect(result.status).toBe(303);
    expect(result.headers.get("location")).toBe(`/contact/result/${outcome}`);
    expect(await result.text()).toBe("");
  }

  await native("long", { ...visitor, message: "a".repeat(5001) });
  await native("sent", { ...visitor, message: "a\r\nb" });
  expect(JSON.parse(String(calls[0].body)).text).toContain("\n\na\nb");
  provider = async () => new Response("provider detail", { status: 500 });
  for (let i = 0; i < 4; i++) await native("failed");
  await native("limited");
  expect(calls).toHaveLength(5);
});

test("native outcome HTML and RSC contain no private address or settings", async ({ request }) => {
  const forbidden = [
    ...Object.values(config),
    process.env.PRIVACY_EMAIL,
    "mailto:",
    "provider detail",
    ...Object.keys(config),
  ];
  for (const code of ["name", "email", "message", "long", "failed", "limited", "sent"]) {
    for (const rsc of [false, true]) {
      const response = await request.get(`/contact/result/${code}`, {
        headers: rsc ? { RSC: "1" } : {},
      });
      expect(response.status()).toBe(200);
      const text = (await response.text()).toLowerCase();
      for (const value of forbidden) {
        if (!value) continue;
        expect(text.includes(value.toLowerCase())).toBe(false);
        expect(text.includes(encodeURIComponent(value).toLowerCase())).toBe(false);
      }
    }
  }
});

test("unknown contact result paths return 404 HTML on first hit", async ({ request }) => {
  const unique = `unknown-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  for (const path of [`/contact/result/${unique}`, "/contact/result/toString", "/contact/result"]) {
    const response = await request.get(path);
    expect(response.status()).toBe(404);
    const html = await response.text();
    expect(html).toContain("<title>Page not found | Nik Malhotra</title>");
    expect(html).toContain("Page not found");
    expect(html).not.toContain("__next_error__");
  }
});
