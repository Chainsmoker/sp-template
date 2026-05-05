import type { FastifyBaseLogger } from 'fastify';
import type { CacheService } from '#shared/cache/cache.service.js';
import type { StorefrontClient } from '#infrastructure/shopify/storefront.client.js';
import type { AdminClient } from '#infrastructure/shopify/admin.client.js';
import type { HealthCheckRegistry } from '#shared/health/health-check.js';
import type { GetHealthUseCase } from '#modules/health/application/use-cases/get-health.usecase.js';
import type { HealthController } from '#modules/health/presentation/health.controller.js';
// <generator:cradle-imports>

declare module '@fastify/awilix' {
	interface Cradle {
		// Infrastructure
		log: FastifyBaseLogger;
		cacheService: CacheService;
		storefrontClient: StorefrontClient;
		adminClient?: AdminClient;
		healthCheckRegistry: HealthCheckRegistry;

		// Health module
		getHealthUseCase: GetHealthUseCase;
		healthController: HealthController;

		// <generator:cradle-types>
	}
}
