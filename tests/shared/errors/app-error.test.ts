import { describe, it, expect } from 'vitest';
import { AppError } from '#shared/errors/app-error.js';
import { ErrorCode } from '#shared/errors/error-codes.js';

describe('AppError', () => {
	it('validation() carries 400 + VALIDATION_ERROR + field details', () => {
		const err = AppError.validation('Invalid input', [{ field: 'email', message: 'Required' }]);
		expect(err).toBeInstanceOf(AppError);
		expect(err.statusCode).toBe(400);
		expect(err.code).toBe(ErrorCode.VALIDATION_ERROR);
		expect(err.details).toEqual([{ field: 'email', message: 'Required' }]);
	});

	it('unauthorized() defaults to 401 + UNAUTHORIZED', () => {
		const err = AppError.unauthorized();
		expect(err.statusCode).toBe(401);
		expect(err.code).toBe(ErrorCode.UNAUTHORIZED);
		expect(err.message).toMatch(/authentication/i);
	});

	it('notFound() defaults to 404 + NOT_FOUND', () => {
		const err = AppError.notFound();
		expect(err.statusCode).toBe(404);
		expect(err.code).toBe(ErrorCode.NOT_FOUND);
	});

	it('upstream() defaults to 502 + UPSTREAM_ERROR', () => {
		const err = AppError.upstream();
		expect(err.statusCode).toBe(502);
		expect(err.code).toBe(ErrorCode.UPSTREAM_ERROR);
	});
});
