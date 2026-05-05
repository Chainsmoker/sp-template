import type { FastifyRedis } from '@fastify/redis';
import type { CacheAdapter } from '../cache-adapter.js';

export class RedisCacheAdapter implements CacheAdapter {
	constructor(private readonly redis: FastifyRedis) {}

	async get<T>(key: string): Promise<T | null> {
		const raw = await this.redis.get(key);
		return raw ? (JSON.parse(raw) as T) : null;
	}

	async set(key: string, value: unknown, ttlSeconds: number): Promise<void> {
		await this.redis.set(key, JSON.stringify(value), 'EX', ttlSeconds);
	}

	async delete(key: string): Promise<void> {
		await this.redis.del(key);
	}

	async exists(key: string): Promise<boolean> {
		return (await this.redis.exists(key)) === 1;
	}

	async flush(prefix: string): Promise<void> {
		const keys = await this.redis.keys(`${prefix}:*`);
		if (keys.length > 0) await this.redis.del(...keys);
	}
}
