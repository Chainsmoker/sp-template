import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
	NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
	PORT: z.coerce.number().int().positive().default(3000),
	HOST: z.string().default('0.0.0.0'),
	LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
	CORS_ORIGIN: z.string().min(1).default('*'),

	// Redis (optional — set REDIS_URL to activate, e.g. redis://user:pass@host:6379)
	REDIS_URL: z.string().optional(),

	// Shopify
	SHOPIFY_STORE_DOMAIN: z.string().min(1),
	SHOPIFY_ACCESS_TOKEN: z.string().min(1),
	SHOPIFY_API_VERSION: z.string().default('2025-10'),
	SHOPIFY_MAX_RETRIES: z.coerce.number().int().min(0).max(3).default(3),

	// Security
	TRUSTED_PROXIES: z.string().default('loopback'),
	API_KEY: z.string().optional(),

	// <generator:env-fields>
});

export const env = envSchema.parse(process.env);
export type Env = z.infer<typeof envSchema>;
