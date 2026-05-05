import type { CacheService } from '#shared/cache/cache.service.js';
import type { HealthCheckFn } from '../health-check.js';

/**
 * Probes the cache backend with a write+read round-trip. Reports the active
 * backend (memory | redis) in `details` so /health makes the running setup
 * obvious.
 */
export function createCacheCheck(cache: CacheService): HealthCheckFn {
	return async () => {
		const probeKey = 'health:probe';
		const expected = `pong:${Date.now()}`;
		await cache.set(probeKey, expected, 5);
		const actual = await cache.get<string>(probeKey);

		const healthy = actual === expected;
		return {
			status: healthy ? 'ok' : 'down',
			details: { backend: cache.backend },
			...(healthy ? {} : { error: 'cache round-trip mismatch' }),
		};
	};
}
