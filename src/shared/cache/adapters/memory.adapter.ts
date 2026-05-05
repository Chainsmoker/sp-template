import type { CacheAdapter } from '../cache-adapter.js';

interface Entry {
	value: string;
	expiresAt: number;
}

export class MemoryCacheAdapter implements CacheAdapter {
	private readonly store = new Map<string, Entry>();

	async get<T>(key: string): Promise<T | null> {
		const entry = this.store.get(key);
		if (!entry) return null;
		if (entry.expiresAt < Date.now()) {
			this.store.delete(key);
			return null;
		}
		return JSON.parse(entry.value) as T;
	}

	async set(key: string, value: unknown, ttlSeconds: number): Promise<void> {
		this.store.set(key, {
			value: JSON.stringify(value),
			expiresAt: Date.now() + ttlSeconds * 1000,
		});
	}

	async delete(key: string): Promise<void> {
		this.store.delete(key);
	}

	async exists(key: string): Promise<boolean> {
		const entry = this.store.get(key);
		return !!entry && entry.expiresAt > Date.now();
	}

	async flush(prefix: string): Promise<void> {
		for (const key of this.store.keys()) {
			if (key.startsWith(`${prefix}:`)) this.store.delete(key);
		}
	}
}
