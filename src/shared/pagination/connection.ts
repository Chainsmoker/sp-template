/**
 * Helpers for Shopify-style cursor pagination (GraphQL Connection spec).
 *
 * Forward:  first + after
 * Backward: last + before
 *
 * Use cases call `normalizePagination(input)` to pick a direction with sensible
 * defaults, then pass the result straight to the Shopify client. After getting
 * the response, call `mapConnection(connection)` to flatten edges → items
 * while preserving pageInfo for the consumer.
 */

export interface PageInfo {
	hasNextPage: boolean;
	hasPreviousPage: boolean;
	startCursor: string | null;
	endCursor: string | null;
}

export interface Connection<T> {
	edges: Array<{ cursor: string; node: T }>;
	pageInfo: PageInfo;
}

export interface Page<T> {
	items: T[];
	pageInfo: PageInfo;
}

export interface CursorPaginationInput {
	first?: number;
	after?: string;
	last?: number;
	before?: string;
}

/**
 * Wire-format variables passed to a Shopify GraphQL connection. At runtime
 * `normalizePagination` only ever sets one direction (forward OR backward).
 *
 * The string index signature lets this type and anything that extends it
 * satisfy `Record<string, unknown>` — required because that's the type the
 * Shopify clients expect for GraphQL `variables`. Module-level interfaces
 * that extend this (e.g. `GetProductsArgs extends PaginationVariables &
 * { query?: string }`) inherit the signature for free.
 */
export interface PaginationVariables {
	[key: string]: unknown;
	first?: number;
	after?: string;
	last?: number;
	before?: string;
}

/**
 * Pick a single direction (forward or backward) and apply defaults. If `last`
 * is specified anywhere, we go backward; otherwise forward with `first` =
 * input.first ?? defaultFirst.
 */
export function normalizePagination(
	input: CursorPaginationInput,
	defaultFirst = 24,
): PaginationVariables {
	if (input.last !== undefined) {
		return { last: input.last, before: input.before };
	}
	return { first: input.first ?? defaultFirst, after: input.after };
}

/** Flatten a Shopify Connection<T> into a Page<T>. */
export function mapConnection<T>(connection: Connection<T>): Page<T> {
	return {
		items: connection.edges.map((edge) => edge.node),
		pageInfo: connection.pageInfo,
	};
}
