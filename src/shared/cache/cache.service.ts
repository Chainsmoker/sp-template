import type { FastifyBaseLogger } from 'fastify';
import type { CacheAdapter } from './cache-adapter.js';

/**
 * Public cache API. Delegates to a backend adapter (memory or Redis) and
 * applies a key prefix so namespaced flushes are safe in shared instances.
 *
 * The adapter is chosen at composition time (see infra.container.ts) — this
 * service stays agnostic of the backend so Redis remains optional.
 */
export type CacheBackend = 'memory' | 'redis';

export class CacheService {
	constructor(
		private readonly adapter: CacheAdapter,
		private readonly log: FastifyBaseLogger,
		public readonly backend: CacheBackend,
		private readonly prefix = 'app',
	) {}

	private k(key: string): string {
		return `${this.prefix}:${key}`;
	}

	async get<T>(key: string): Promise<T | null> {
		try {
			return await this.adapter.get<T>(this.k(key));
		} catch {
			this.log.warn(`CacheService.get failed for key: ${key}`);
			return null;
		}
	}

	async set(key: string, value: unknown, ttlSeconds: number): Promise<void> {
		try {
			await this.adapter.set(this.k(key), value, ttlSeconds);
		} catch {
			this.log.warn(`CacheService.set failed for key: ${key}`);
		}
	}

	async delete(key: string): Promise<void> {
		try {
			await this.adapter.delete(this.k(key));
		} catch {
			this.log.warn(`CacheService.delete failed for key: ${key}`);
		}
	}

	async exists(key: string): Promise<boolean> {
		try {
			return await this.adapter.exists(this.k(key));
		} catch {
			this.log.warn(`CacheService.exists failed for key: ${key}`);
			return false;
		}
	}

	async flush(): Promise<void> {
		try {
			await this.adapter.flush(this.prefix);
		} catch {
			this.log.warn('CacheService.flush failed');
		}
	}
}
