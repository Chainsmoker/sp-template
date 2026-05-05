import type { FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import { appConfig } from '#config/app.js';

export async function registerCors(app: FastifyInstance): Promise<void> {
	await app.register(cors, {
		origin: appConfig.cors.origin,
		credentials: appConfig.cors.credentials,
		methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
		allowedHeaders: ['Content-Type', 'Authorization', 'X-API-Key'],
		maxAge: 86400,
	});
}
