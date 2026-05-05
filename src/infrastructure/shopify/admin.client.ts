import { createAdminApiClient, type AdminApiClient } from '@shopify/admin-api-client';
import type { ShopifyConfig } from '#config/shopify.js';
import { ShopifyErrorMapper } from './mappers/shopify-error.mapper.js';
import { AppError } from '#shared/errors/app-error.js';
import { ErrorCode } from '#shared/errors/error-codes.js';

export interface AdminRequestOptions {
	variables?: Record<string, unknown>;
	headers?: Record<string, string>;
	apiVersion?: string;
	retries?: number;
}

interface AdminResponse<TData> {
	data?: TData;
	errors?: {
		graphQLErrors?: unknown[];
		message?: string;
	};
}

export class AdminClient {
	private readonly client: AdminApiClient;

	constructor(shopifyConfig: ShopifyConfig) {
		if (!shopifyConfig.adminAccessToken) {
			throw new AppError(
				'SHOPIFY_ADMIN_ACCESS_TOKEN is required to use Shopify Admin API',
				ErrorCode.INTERNAL_ERROR,
				500,
			);
		}

		this.client = createAdminApiClient({
			storeDomain: shopifyConfig.storeDomain,
			accessToken: shopifyConfig.adminAccessToken,
			apiVersion: shopifyConfig.apiVersion,
			retries: Math.min(shopifyConfig.maxRetries, 3),
		});
	}

	async request<TData>(operation: string, options: AdminRequestOptions = {}): Promise<TData> {
		try {
			const response = (await this.client.request(operation, {
				variables: options.variables,
				headers: options.headers,
				apiVersion: options.apiVersion,
				retries: options.retries,
			})) as AdminResponse<TData>;

			if (response.errors?.graphQLErrors && response.errors.graphQLErrors.length > 0) {
				throw ShopifyErrorMapper.fromGraphqlErrors(response.errors.graphQLErrors);
			}

			if (!response.data) {
				throw ShopifyErrorMapper.fromUnknown(new Error('Admin API returned empty data'));
			}

			return response.data;
		} catch (error) {
			throw ShopifyErrorMapper.fromUnknown(error);
		}
	}
}
