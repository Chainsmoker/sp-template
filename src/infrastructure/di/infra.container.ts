import type { FastifyInstance } from 'fastify';
import { diContainer } from '@fastify/awilix';
import { asClass, asFunction, asValue } from 'awilix';
import { appConfig } from '#config/app.js';
import { CacheService } from '#shared/cache/cache.service.js';
import { MemoryCacheAdapter } from '#shared/cache/adapters/memory.adapter.js';
import { RedisCacheAdapter } from '#shared/cache/adapters/redis.adapter.js';
import { HealthCheckRegistry } from '#shared/health/health-check.js';
import { StorefrontClient } from '#infrastructure/shopify/storefront.client.js';
import { AdminClient } from '#infrastructure/shopify/admin.client.js';
import { shopifyConfig } from '#config/shopify.js';
// <generator:infra-imports>

export function registerInfraContainer(app: FastifyInstance): void {
	diContainer.register({
		log: asValue(app.log),
		cacheService: asFunction(() => {
			const useRedis = appConfig.redis.enabled && !!app.redis;
			const adapter = useRedis
				? new RedisCacheAdapter(app.redis)
				: new MemoryCacheAdapter();
			return new CacheService(adapter, app.log, useRedis ? 'redis' : 'memory');
		}).singleton(),
		storefrontClient: asFunction(() => new StorefrontClient(shopifyConfig)).singleton(),
		healthCheckRegistry: asClass(HealthCheckRegistry).singleton(),
		// Admin client only registered if token is available
		...(shopifyConfig.adminAccessToken
			? {
					adminClient: asFunction(() => new AdminClient(shopifyConfig)).singleton(),
				}
			: {}),
		// <generator:infra-registrations>
	});
}
