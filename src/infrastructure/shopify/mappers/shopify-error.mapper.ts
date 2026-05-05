import { AppError } from '#shared/errors/app-error.js';
import { ErrorCode } from '#shared/errors/error-codes.js';

interface GraphQLErrorLike {
	message?: string;
	extensions?: {
		code?: string;
	};
}

export class ShopifyErrorMapper {
	static fromGraphqlErrors(errors: unknown[]): AppError {
		const list = errors as GraphQLErrorLike[];
		const first = list[0];
		const message = first?.message ?? 'Shopify GraphQL error';
		const code = first?.extensions?.code;

		// Map Shopify-specific codes to appropriate HTTP status
		const statusCode = code === 'THROTTLED' ? 429 : 502;

		return new AppError(message, ErrorCode.SHOPIFY_ERROR, statusCode, [
			{ field: 'shopify', message: `${message} (${list.length} error(s))` },
		]);
	}

	static fromUnknown(error: unknown): AppError {
		if (error instanceof AppError) return error;

		const message = error instanceof Error ? error.message : 'Shopify request failed';

		return new AppError(message, ErrorCode.SHOPIFY_ERROR, 502, [{ field: 'shopify', message }]);
	}
}
