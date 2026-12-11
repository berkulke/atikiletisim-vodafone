import Redis from "ioredis";

const globalForCache = globalThis as unknown as {
  redisClient: Redis | null | undefined;
  memoryCache: Map<string, string> | undefined;
  memoryTimers: Map<string, ReturnType<typeof setTimeout>> | undefined;
};

function getMemoryCache(): Map<string, string> {
  if (!globalForCache.memoryCache) {
    globalForCache.memoryCache = new Map();
  }
  return globalForCache.memoryCache;
}

function getMemoryTimers(): Map<string, ReturnType<typeof setTimeout>> {
  if (!globalForCache.memoryTimers) {
    globalForCache.memoryTimers = new Map();
  }
  return globalForCache.memoryTimers;
}

export function getRedisClient(): Redis | null {
  const url = process.env.REDIS_URL?.trim();
  if (!url) return null;

  if (globalForCache.redisClient === undefined) {
    const client = new Redis(url, {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
      connectTimeout: 1500,
    });

    client.on("error", () => {
      // Redis optional fallback: do not crash app when Redis is unreachable
    });
    globalForCache.redisClient = client;
  }

  return globalForCache.redisClient;
}

export async function getOrSetCache<T>(
  key: string,
  ttlSeconds: number,
  fetcher: () => Promise<T>
): Promise<T> {
  const client = getRedisClient();
  if (client) {
    try {
      if (client.status === "wait") {
        await client.connect();
      }
      const cached = await client.get(key);
      if (cached) {
        return JSON.parse(cached) as T;
      }
    } catch {
      // Fall back to in-memory cache below
    }
  }

  const mem = getMemoryCache();
  const memValue = mem.get(key);
  if (memValue !== undefined) {
    return JSON.parse(memValue) as T;
  }

  const fresh = await fetcher();
  const serialized = JSON.stringify(fresh);

  mem.set(key, serialized);
  const timers = getMemoryTimers();
  const existingTimer = timers.get(key);
  if (existingTimer) clearTimeout(existingTimer);
  const timer = setTimeout(() => {
    mem.delete(key);
    timers.delete(key);
  }, ttlSeconds * 1000);
  if (typeof timer === "object" && timer && "unref" in timer) {
    (timer as { unref: () => void }).unref();
  }
  timers.set(key, timer);

  if (client) {
    try {
      await client.set(key, serialized, "EX", ttlSeconds);
    } catch {
      // ignore cache write errors
    }
  }

  return fresh;
}

export async function invalidateCacheKeys(keys: string[]): Promise<void> {
  if (keys.length === 0) return;

  const mem = getMemoryCache();
  const timers = getMemoryTimers();
  for (const key of keys) {
    mem.delete(key);
    const t = timers.get(key);
    if (t) {
      clearTimeout(t);
      timers.delete(key);
    }
  }

  const client = getRedisClient();
  if (!client) return;

  try {
    if (client.status === "wait") {
      await client.connect();
    }
    await client.del(...keys);
  } catch {
    // ignore cache invalidation errors
  }
}
