import type { FastifyRequest, FastifyReply } from 'fastify';
import { AppError } from '#shared/errors/app-error.js';

export async function requireAuth(request: FastifyRequest, _reply: FastifyReply): Promise<void> {
	const header = request.headers.authorization;
	if (!header || !header.startsWith('Bearer ')) {
		throw AppError.unauthorized();
	}

	const token = header.slice(7);
	if (!token) {
		throw AppError.unauthorized();
	}

	request.accessToken = token;
}
