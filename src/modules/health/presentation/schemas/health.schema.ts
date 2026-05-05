import { z } from 'zod';

export const healthCheckStatusSchema = z.enum(['ok', 'degraded', 'down']);

export const healthCheckResultSchema = z.object({
	name: z.string(),
	status: healthCheckStatusSchema,
	latencyMs: z.number(),
	error: z.string().optional(),
	details: z.record(z.string(), z.unknown()).optional(),
});

export const healthResponseSchema = z.object({
	status: healthCheckStatusSchema,
	timestamp: z.string(),
	uptime: z.number(),
	checks: z.array(healthCheckResultSchema),
});

export type HealthResponse = z.infer<typeof healthResponseSchema>;

export const healthRouteSchema = {
	tags: ['System'],
	summary: 'Health check',
	description:
		'Status-page-style health endpoint. Runs every registered check (cache, Shopify, modules) in parallel and aggregates the worst status.',
	response: {
		200: healthResponseSchema,
	},
};
