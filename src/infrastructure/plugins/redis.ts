import type { FastifyInstance } from 'fastify';
import { appConfig } from '#config/app.js';

export async function registerRedis(app: FastifyInstance): Promise<void> {
	if (!appConfig.redis.enabled || !appConfig.redis.url) {
		app.log.info('Redis disabled — skipping registration');
		return;
	}

	const fastifyRedis = await import('@fastify/redis');
	await app.register(fastifyRedis.default, {
		url: appConfig.redis.url,
		maxRetriesPerRequest: 3,
		lazyConnect: true,
	});
}
