import { env } from './env.js';

export const shopifyConfig = {
	storeDomain: env.SHOPIFY_STORE_DOMAIN,
	storefrontAccessToken: env.SHOPIFY_ACCESS_TOKEN,
	adminAccessToken: env.SHOPIFY_ACCESS_TOKEN,
	apiVersion: env.SHOPIFY_API_VERSION,
	maxRetries: env.SHOPIFY_MAX_RETRIES,
} as const;

export type ShopifyConfig = typeof shopifyConfig;
