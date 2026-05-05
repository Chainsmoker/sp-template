import { env } from './env.js';

export const appConfig = {
	port: env.PORT,
	host: env.HOST,
	nodeEnv: env.NODE_ENV,
	isDev: env.NODE_ENV === 'development',
	isProd: env.NODE_ENV === 'production',
	isTest: env.NODE_ENV === 'test',

	redis: {
		enabled: !!env.REDIS_URL,
		url: env.REDIS_URL,
	},

	cors: {
		origin: env.CORS_ORIGIN === '*' ? true : env.CORS_ORIGIN.split(',').map((s) => s.trim()),
		credentials: true,
	},

	rateLimit: {
		global: true,
		max: env.NODE_ENV === 'production' ? 60 : 200,
		timeWindow: '1 minute',
	},

	security: {
		trustedProxies: env.TRUSTED_PROXIES,
		apiKey: env.API_KEY,
	},
} as const;
