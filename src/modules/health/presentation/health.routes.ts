import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { healthRouteSchema } from './schemas/health.schema.js';

export const healthRoutes: FastifyPluginAsyncZod = async (fastify) => {
	const { healthController } = fastify.diContainer.cradle;

	fastify.get(
		'/health',
		{
			schema: healthRouteSchema,
			config: { rateLimit: false },
		},
		(req, reply) => healthController.getHealth(req, reply),
	);
};
