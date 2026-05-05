import { z } from 'zod';

export const emailField = z
	.string()
	.trim()
	.email('Please provide a valid email address.')
	.min(1, 'Email is required.');

export const passwordField = z
	.string()
	.min(8, 'Password must be at least 8 characters long.')
	.regex(
		/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
		'Password must contain at least one lowercase letter, one uppercase letter, and one number.',
	);

export const firstNameField = z
	.string()
	.trim()
	.min(1, 'First name cannot be empty.')
	.max(120, 'First name must be at most 120 characters long.');

export const lastNameField = z
	.string()
	.trim()
	.min(1, 'Last name cannot be empty.')
	.max(120, 'Last name must be at most 120 characters long.');

export const phoneE164Field = z
	.string()
	.trim()
	.regex(/^\+[1-9]\d{1,14}$/, 'Phone must be a valid E.164 number (e.g. +14155552671).');

export const tokenField = z
	.string()
	.trim()
	.min(1, 'Token cannot be empty.')
	.max(1000, 'Token must be at most 1000 characters long.');

export const idField = z.string().trim().min(1, 'ID is required.');

export const paginationSchema = z.object({
	cursor: z.string().optional(),
	limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type PaginationInput = z.infer<typeof paginationSchema>;
