import type { FastifyInstance } from 'fastify';
import helmet from '@fastify/helmet';

export async function registerHelmet(app: FastifyInstance): Promise<void> {
	await app.register(helmet, {
		global: true,
		contentSecurityPolicy: {
			directives: {
				defaultSrc: ["'self'"],
				scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
				styleSrc: ["'self'", "'unsafe-inline'", 'https:'],
				imgSrc: ["'self'", 'data:', 'https:', 'validator.swagger.io'],
				connectSrc: ["'self'"],
				fontSrc: ["'self'", 'data:'],
				objectSrc: ["'none'"],
				frameSrc: ["'none'"],
				baseUri: ["'self'"],
				formAction: ["'self'"],
			},
		},
		crossOriginEmbedderPolicy: false,
		crossOriginResourcePolicy: { policy: 'cross-origin' },
		referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
		hsts: {
			maxAge: 31536000,
			includeSubDomains: true,
			preload: true,
		},
	});
}
