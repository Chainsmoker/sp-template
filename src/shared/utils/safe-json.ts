export function safeJsonParse<T = unknown>(input: string): T | null {
	try {
		return JSON.parse(input) as T;
	} catch {
		return null;
	}
}
