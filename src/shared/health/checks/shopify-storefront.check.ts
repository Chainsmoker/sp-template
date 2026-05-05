import type { StorefrontClient } from '#infrastructure/shopify/storefront.client.js';
import type { HealthCheckFn } from '../health-check.js';

const PROBE_QUERY = `query healthProbe { shop { name primaryDomain { url } } }`;

interface ShopProbe {
	shop: {
		name: string;
		primaryDomain: { url: string };
	};
}

/**
 * Probes Shopify Storefront API with a minimal `shop` query. Confirms the
 * store domain + token + API version path is healthy.
 */
export function createShopifyStorefrontCheck(client: StorefrontClient): HealthCheckFn {
	return async () => {
		const data = await client.request<ShopProbe>(PROBE_QUERY);
		return {
			status: 'ok',
			details: {
				shopName: data.shop.name,
				primaryDomain: data.shop.primaryDomain.url,
			},
		};
	};
}
