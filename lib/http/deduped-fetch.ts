/**
 * Prevents duplicate backend calls within a short window.
 * - In-flight: identical method + URL + body share one Promise.
 * - Completed GET/HEAD: cloned responses cached briefly (default 500ms).
 */

const DEFAULT_CACHE_MS = 500;

type DedupedFetchInit = RequestInit & {
  /** TTL for completed GET/HEAD cache entries. Default 500ms. */
  dedupeWindowMs?: number;
  /** Bypass deduplication entirely (e.g. file uploads). */
  skipDedupe?: boolean;
};

const inFlight = new Map<string, Promise<Response>>();
const recentCache = new Map<
  string,
  { response: Response; expiresAt: number }
>();

function resolveUrl(input: RequestInfo | URL): string {
  if (typeof input === "string") return input;
  if (input instanceof URL) return input.href;
  return input.url;
}

function bodyKey(body: BodyInit | null | undefined): string {
  if (body == null) return "";
  if (typeof body === "string") return body;
  return "[non-string-body]";
}

function buildCacheKey(input: RequestInfo | URL, init?: RequestInit): string {
  const method = (init?.method ?? "GET").toUpperCase();
  const url = resolveUrl(input);
  const credentials = init?.credentials ?? "same-origin";
  return `${method}:${url}:${bodyKey(init?.body)}:${credentials}`;
}

function isCacheableMethod(method: string): boolean {
  return method === "GET" || method === "HEAD";
}

function pruneExpiredCache(now: number): void {
  for (const [key, entry] of recentCache) {
    if (entry.expiresAt <= now) recentCache.delete(key);
  }
}

export async function dedupedFetch(
  input: RequestInfo | URL,
  init?: DedupedFetchInit,
): Promise<Response> {
  const { dedupeWindowMs = DEFAULT_CACHE_MS, skipDedupe, ...fetchInit } =
    init ?? {};

  // Server-side: never share in-flight/cache across users or requests.
  if (typeof window === "undefined" || skipDedupe) {
    return fetch(input, fetchInit);
  }

  const method = (fetchInit.method ?? "GET").toUpperCase();

  const key = buildCacheKey(input, fetchInit);
  const now = Date.now();

  if (isCacheableMethod(method)) {
    const cached = recentCache.get(key);
    if (cached && cached.expiresAt > now) {
      return cached.response.clone();
    }
  }

  const pending = inFlight.get(key);
  if (pending) {
    const response = await pending;
    return response.clone();
  }

  const promise = fetch(input, fetchInit)
    .then((response) => {
      inFlight.delete(key);
      if (isCacheableMethod(method) && response.ok) {
        recentCache.set(key, {
          response: response.clone(),
          expiresAt: now + dedupeWindowMs,
        });
        pruneExpiredCache(now);
      }
      return response;
    })
    .catch((error) => {
      inFlight.delete(key);
      throw error;
    });

  inFlight.set(key, promise);
  const response = await promise;
  return response.clone();
}
