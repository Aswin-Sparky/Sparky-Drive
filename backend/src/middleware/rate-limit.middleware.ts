import type { NextFunction, Request, Response } from 'express'

type RateLimitEntry = {
  count: number
  resetAt: number
}

export type RateLimitOptions = {
  windowMs: number
  max: number
  code?: string
  message?: string
  keyPrefix?: string
}

/**
 * Creates an in-memory IP-based rate limiter middleware for sensitive endpoints.
 */
export function createRateLimiter(options: RateLimitOptions) {
  const store = new Map<string, RateLimitEntry>()
  const cleanupIntervalMs = Math.max(options.windowMs, 60_000)

  const timer = setInterval(() => {
    const now = Date.now()
    for (const [key, entry] of store.entries()) {
      if (entry.resetAt <= now) {
        store.delete(key)
      }
    }
  }, cleanupIntervalMs)
  timer.unref()

  return (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now()
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown'
    const key = `${options.keyPrefix ?? 'rl'}:${clientIp}`
    const existing = store.get(key)

    if (!existing || existing.resetAt <= now) {
      store.set(key, { count: 1, resetAt: now + options.windowMs })
      return next()
    }

    existing.count += 1
    if (existing.count > options.max) {
      const retryAfterSeconds = Math.max(1, Math.ceil((existing.resetAt - now) / 1000))
      res.setHeader('Retry-After', String(retryAfterSeconds))
      return res.status(429).json({
        code: options.code ?? 'RATE_LIMIT_EXCEEDED',
        message: options.message ?? 'Too many requests. Please try again shortly.',
      })
    }

    return next()
  }
}
