import { z } from 'zod';

/**
 * Zod schema for cursor pagination query params. Use it directly as a route's
 * `querystring`, or `.extend({...})` it to add resource-specific filters.
 *
 * Caller may pass forward (first + after) or backward (last + before) — never
 * both directions in the same request.
 */
export const cursorPaginationQuerySchema = z
	.object({
		first: z.coerce.number().int().min(1).max(100).optional(),
		after: z.string().optional(),
		last: z.coerce.number().int().min(1).max(100).optional(),
		before: z.string().optional(),
	})
	.refine((q) => !(q.first !== undefined && q.last !== undefined), {
		message: '`first` and `last` are mutually exclusive',
		path: ['first'],
	});

export type CursorPaginationQuery = z.infer<typeof cursorPaginationQuerySchema>;
