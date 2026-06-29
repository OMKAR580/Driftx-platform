import { Redis } from "@upstash/redis";

import { reportServerError } from "@/server/log";

type Bucket = { resetAt: number; count: number };
const buckets = new Map<string, Bucket>();

let redis: Redis | null | undefined;

function getRedis() {
  if (redis !== undefined) return redis;

  redis = process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
    ? Redis.fromEnv()
    : null;

  return redis;
}

export async function rateLimit({
  key,
  limit,
  windowMs,
}: {
  key: string;
  limit: number;
  windowMs: number;
}): Promise<{ ok: boolean; remaining: number; resetAt: number }> {
  const now = Date.now();
  const redisClient = getRedis();

  if (redisClient) {
    try {
      const current = await redisClient.incr(key);
      if (current === 1) {
        await redisClient.pexpire(key, windowMs);
      }

      const resetAt = now + windowMs;
      if (current > limit) {
        return { ok: false, remaining: 0, resetAt };
      }
      return { ok: true, remaining: limit - current, resetAt };
    } catch (error) {
      reportServerError("Redis rate limiter failed; falling back to in-memory limiter", error);
    }
  }

  const existing = buckets.get(key);
  if (!existing || existing.resetAt <= now) {
    const resetAt = now + windowMs;
    buckets.set(key, { resetAt, count: 1 });
    return { ok: true, remaining: limit - 1, resetAt };
  }

  if (existing.count >= limit) {
    return { ok: false, remaining: 0, resetAt: existing.resetAt };
  }

  existing.count += 1;
  buckets.set(key, existing);
  return { ok: true, remaining: limit - existing.count, resetAt: existing.resetAt };
}