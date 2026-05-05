import type { FastifyInstance } from 'fastify';
import rateLimit from '@fastify/rate-limit';
import { appConfig } from '#config/app.js';

export async function registerRateLimit(app: FastifyInstance): Promise<void> {
	await app.register(rateLimit, {
		max: appConfig.rateLimit.max,
		timeWindow: appConfig.rateLimit.timeWindow,
		// Use Redis store only when available, otherwise in-memory (default)
		...(appConfig.redis.enabled && app.redis ? { redis: app.redis } : {}),
		nameSpace: 'rl:',
		addHeadersOnExceeding: {
			'x-ratelimit-limit': true,
			'x-ratelimit-remaining': true,
			'x-ratelimit-reset': true,
		},
		addHeaders: {
			'x-ratelimit-limit': true,
			'x-ratelimit-remaining': true,
			'x-ratelimit-reset': true,
			'retry-after': true,
		},
	});
}
