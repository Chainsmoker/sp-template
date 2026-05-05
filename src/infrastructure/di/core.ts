import type { FastifyInstance } from 'fastify';
import { diContainer } from '@fastify/awilix';
import { registerInfraContainer } from './infra.container.js';
import { registerApplicationContainer } from './application.container.js';

export async function setupContainer(app: FastifyInstance): Promise<void> {
	registerInfraContainer(app);
	registerApplicationContainer();
}

export { diContainer };
