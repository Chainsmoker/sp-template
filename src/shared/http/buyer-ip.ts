import type { FastifyRequest } from 'fastify';

export function extractClientIp(request: FastifyRequest): string {
	const forwarded = request.headers['x-forwarded-for'];
	if (typeof forwarded === 'string') {
		return forwarded.split(',')[0].trim();
	}
	if (Array.isArray(forwarded) && forwarded.length > 0) {
		return forwarded[0].split(',')[0].trim();
	}

	const realIp = request.headers['x-real-ip'];
	if (typeof realIp === 'string') {
		return realIp.trim();
	}

	return request.ip;
}
