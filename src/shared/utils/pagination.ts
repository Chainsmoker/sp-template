interface PaginatedResult<T> {
	items: T[];
	cursor: string | null;
	hasMore: boolean;
}

export function buildPaginatedResponse<T>(
	items: T[],
	limit: number,
	getCursor: (item: T) => string,
): PaginatedResult<T> {
	const hasMore = items.length > limit;
	const sliced = hasMore ? items.slice(0, limit) : items;
	const cursor = sliced.length > 0 ? getCursor(sliced[sliced.length - 1]) : null;

	return {
		items: sliced,
		cursor,
		hasMore,
	};
}
