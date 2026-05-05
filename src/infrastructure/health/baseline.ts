import type { FastifyInstance } from 'fastify';
import { createCacheCheck } from '#shared/health/checks/cache.check.js';
import { createShopifyStorefrontCheck } from '#shared/health/checks/shopify-storefront.check.js';
import { createShopifyAdminCheck } from '#shared/health/checks/shopify-admin.check.js';

/**
 * Wires the always-on health checks (cache + Shopify) into the registry. The
 * CLI / generator inserts module-specific checks below the marker.
 */
export function registerBaselineHealthChecks(app: FastifyInstance): void {
	const { healthCheckRegistry, cacheService, storefrontClient, adminClient } =
		app.diContainer.cradle;

	healthCheckRegistry.register('cache', createCacheCheck(cacheService), { timeoutMs: 1500 });

	healthCheckRegistry.register(
		'shopify-storefront',
		createShopifyStorefrontCheck(storefrontClient),
		{ timeoutMs: 4000 },
	);

	if (adminClient) {
		healthCheckRegistry.register(
			'shopify-admin',
			createShopifyAdminCheck(adminClient),
			{ timeoutMs: 4000 },
		);
	}

	// <generator:health-checks>
	// Module checks are registered below this marker by the CLI generator.
}
