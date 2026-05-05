export const CACHE_TTL = {
	STATIC_CONFIG: 86_400,
	STATIC_TRANSLATIONS: 3_600,
	CONTENT_LIST: 1_800,
	CONTENT_DETAIL: 3_600,
	CATALOG_LIST: 60,
	CATALOG_DETAIL: 120,
	CATALOG_SEARCH: 60,
	USER_PROFILE: 300,
	USER_PREFERENCES: 600,
} as const;

export function generateCacheKey(
	category: string,
	subType: string,
	identifier?: string | Record<string, unknown>,
): string {
	const id =
		typeof identifier === 'string'
			? identifier
			: identifier
				? Buffer.from(JSON.stringify(identifier)).toString('base64url')
				: 'base';

	return `cache:${category}:${subType}:${id}`;
}
