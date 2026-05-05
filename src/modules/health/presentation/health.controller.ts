import type { FastifyReply, FastifyRequest } from 'fastify';
import type { GetHealthUseCase } from '#modules/health/application/use-cases/get-health.usecase.js';

export class HealthController {
	constructor(private readonly getHealthUseCase: GetHealthUseCase) {}

	async getHealth(_request: FastifyRequest, reply: FastifyReply) {
		const result = await this.getHealthUseCase.execute();
		return reply.send(result);
	}
}
