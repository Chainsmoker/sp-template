import { z } from 'zod';

// Helper to generate an example object from a Zod schema, used to populate
// OpenAPI request/response example fields when crafting route schemas.
export function generateExample<T extends z.ZodTypeAny>(schema: T): Record<string, unknown> {
	return getExampleFromSchema(schema) as Record<string, unknown>;
}

function getExampleFromSchema(schema: z.ZodTypeAny): unknown {
	const s = schema as any;
	if (s instanceof z.ZodString) return generateStringExample(s);
	if (s instanceof z.ZodNumber) return generateNumberExample(s);
	if (s instanceof z.ZodBoolean) return true;
	if (s instanceof z.ZodArray) return [getExampleFromSchema(s.element as any)];
	if (s instanceof z.ZodObject) {
		const example: Record<string, unknown> = {};
		for (const [key, value] of Object.entries(s.shape)) {
			example[key] = getExampleFromSchema(value as any);
		}
		return example;
	}
	if (s instanceof z.ZodNullable) return getExampleFromSchema(s.unwrap() as any);
	if (s instanceof z.ZodOptional) return getExampleFromSchema(s.unwrap() as any);
	return undefined;
}

function generateStringExample(schema: any): string {
	const checks = (schema._def?.checks ?? []) as Array<{ kind: string; value?: number | string }>;

	if (checks.some((c) => c.kind === 'email')) return 'user@example.com';
	if (checks.some((c) => c.kind === 'datetime')) return '2024-01-15T10:30:00Z';
	if (checks.some((c) => c.kind === 'uuid')) return 'usr_1234567890abcdef';
	if (checks.some((c) => c.kind === 'date')) return '2024-01-15';

	const minCheck = checks.find((c) => c.kind === 'min');
	if (minCheck && typeof minCheck.value === 'number') {
		return 'a'.repeat(minCheck.value);
	}

	return 'string';
}

function generateNumberExample(schema: any): number {
	const checks = (schema._def?.checks ?? []) as Array<{ kind: string; value?: number }>;

	if (checks.some((c) => c.kind === 'int')) return 1;
	if (checks.some((c) => c.kind === 'gt' && c.value === 0)) return 1;

	return 0;
}

// Generic envelope schemas reused across modules.
export const responseSchemas = {
	error: {
		type: 'object',
		properties: {
			status: { type: 'string', example: 'error' },
			code: { type: 'string', example: 'VALIDATION_ERROR' },
			message: { type: 'string', example: 'Invalid input data' },
			details: {
				type: 'array',
				items: {
					type: 'object',
					properties: {
						field: { type: 'string', example: 'email' },
						message: { type: 'string', example: 'Invalid email format' },
					},
				},
			},
		},
	},
	success: {
		type: 'object',
		properties: {
			status: { type: 'string', example: 'success' },
			message: { type: 'string', example: 'Operation completed successfully' },
		},
	},
} as const;
