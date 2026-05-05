/**
 * Uniform API response wrapper.
 */
export function ok<T>(data: T) {
	return { success: true as const, data };
}

export function fail(message: string, code: string, details?: unknown) {
	return { success: false as const, error: { message, code, details } };
}
