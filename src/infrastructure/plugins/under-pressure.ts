import type { FastifyInstance } from 'fastify';
import underPressure from '@fastify/under-pressure';

export async function registerUnderPressure(app: FastifyInstance): Promise<void> {
	await app.register(underPressure, {
		maxEventLoopDelay: 1000,
		maxHeapUsedBytes: 800_000_000,
		maxRssBytes: 1_000_000_000,
		maxEventLoopUtilization: 0.98,
		// /health is exposed by health.routes; this plugin only adds backpressure detection.
		exposeStatusRoute: false,
		retryAfter: 50,
	});
}
