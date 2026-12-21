// Per warm instance. Entries are ordered by the start of their fixed window.
export const MAX_BUCKETS = 4096;
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 5 * 60_000;

const attempts = new Map<string, { count: number; expires: number }>();

const ipHeaders = [
  "x-vercel-forwarded-for",
  "x-nf-client-connection-ip",
  "x-real-ip",
  "x-forwarded-for",
] as const;

function rightmostHop(value: string | null) {
  if (!value) return "";
  const parts = value.split(",");
  for (let i = parts.length - 1; i >= 0; i--) {
    const hop = parts[i].trim();
    if (hop) return hop;
  }
  return "";
}

export function rateLimitKey(request: Request) {
  for (const header of ipHeaders) {
    const hop = rightmostHop(request.headers.get(header));
    if (hop) return hop;
  }
  return "local";
}

export function rateLimited(request: Request) {
  const ip = rateLimitKey(request);
  const now = Date.now();
  for (const [key, entry] of attempts) {
    if (entry.expires > now) break;
    attempts.delete(key);
  }
  const entry = attempts.get(ip);
  if (entry) return ++entry.count > MAX_ATTEMPTS;
  while (attempts.size >= MAX_BUCKETS) {
    const oldest = attempts.keys().next().value;
    if (oldest === undefined) break;
    attempts.delete(oldest);
  }
  attempts.set(ip, { count: 1, expires: now + WINDOW_MS });
  return false;
}

export function resetRateLimit() {
  attempts.clear();
}
