import type { AdminClient } from '#infrastructure/shopify/admin.client.js';
import type { HealthCheckFn } from '../health-check.js';

const PROBE_QUERY = `query adminHealthProbe { shop { name } }`;

interface ShopProbe {
	shop: { name: string };
}

/**
 * Probes Shopify Admin API. Only register this check when the Admin client is
 * actually wired in (admin token present).
 */
export function createShopifyAdminCheck(client: AdminClient): HealthCheckFn {
	return async () => {
		const data = await client.request<ShopProbe>(PROBE_QUERY);
		return {
			status: 'ok',
			details: { shopName: data.shop.name },
		};
	};
}
