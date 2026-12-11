import { isIP } from "node:net";

const REQUEST_WINDOW_MS = 60_000;
const CLEANUP_INTERVAL_MS = 60_000;
const MAX_KEYS = 10_000;
export const VIEW_REQUEST_LIMIT = 20;
export const RATE_LIMIT_ERROR_MESSAGE = "요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.";
type RequestRecordType = { count: number; expires: number };
const requests = new Map<string, RequestRecordType>();
let nextCleanupAt = 0;

const removeExpiredRequests = (now: number) => {
  for (const [storedKey, entry] of requests) {
    if (entry.expires <= now) requests.delete(storedKey);
  }
  nextCleanupAt = now + CLEANUP_INTERVAL_MS;
};

const removeOldestRequest = () => {
  const oldestKey = requests.keys().next().value;
  if (oldestKey !== undefined) requests.delete(oldestKey);
};

export function limitRequest(address: string | null, action: string, limit: number, now = Date.now()): number {
  const ip = address && isIP(address) ? address : "unknown";
  const key = `${action}:${ip}`;
  if (now >= nextCleanupAt) removeExpiredRequests(now);
  const current = requests.get(key);
  if (current) {
    if (current.expires <= now) {
      requests.set(key, { count: 1, expires: now + REQUEST_WINDOW_MS });
      return 0;
    }
    if (current.count >= limit) return Math.max(1, Math.ceil((current.expires - now) / 1000));
    current.count += 1;
    return 0;
  }
  if (requests.size >= MAX_KEYS) removeExpiredRequests(now);
  if (requests.size >= MAX_KEYS) removeOldestRequest();
  requests.set(key, { count: 1, expires: now + REQUEST_WINDOW_MS });
  return 0;
}
