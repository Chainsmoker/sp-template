import { createStorefrontApiClient } from '@shopify/storefront-api-client';
import type { ShopifyConfig } from '#config/shopify.js';
import { ShopifyErrorMapper } from './mappers/shopify-error.mapper.js';
import { AppError } from '#shared/errors/app-error.js';
import { ErrorCode } from '#shared/errors/error-codes.js';

export interface StorefrontRequestOptions {
	variables?: Record<string, unknown>;
	headers?: Record<string, string>;
	buyerIp?: string;
	apiVersion?: string;
	retries?: number;
}

interface StorefrontResponse<TData> {
	data?: TData;
	errors?: {
		graphQLErrors?: unknown[];
		message?: string;
	};
}

export class StorefrontClient {
	private readonly client: ReturnType<typeof createStorefrontApiClient>;

	constructor(shopifyConfig: ShopifyConfig) {
		if (!shopifyConfig.storefrontAccessToken) {
			throw new AppError(
				'SHOPIFY_STOREFRONT_ACCESS_TOKEN is required',
				ErrorCode.INTERNAL_ERROR,
				500,
			);
		}

		this.client = createStorefrontApiClient({
			storeDomain: shopifyConfig.storeDomain,
			privateAccessToken: shopifyConfig.storefrontAccessToken,
			apiVersion: shopifyConfig.apiVersion,
			retries: shopifyConfig.maxRetries,
		});
	}

	async request<TData>(
		operation: string,
		options: StorefrontRequestOptions = {},
	): Promise<TData> {
		try {
			const response = (await this.client.request(operation, {
				variables: options.variables,
				headers: {
					...options.headers,
					...(options.buyerIp ? { 'Shopify-Storefront-Buyer-IP': options.buyerIp } : {}),
				},
				apiVersion: options.apiVersion,
				retries: options.retries,
			})) as StorefrontResponse<TData>;

			if (response.errors?.graphQLErrors && response.errors.graphQLErrors.length > 0) {
				throw ShopifyErrorMapper.fromGraphqlErrors(response.errors.graphQLErrors);
			}

			if (!response.data) {
				throw ShopifyErrorMapper.fromUnknown(
					new Error('Storefront API returned empty data'),
				);
			}

			return response.data;
		} catch (error) {
			throw ShopifyErrorMapper.fromUnknown(error);
		}
	}
}
