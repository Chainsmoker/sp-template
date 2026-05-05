import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { ZodError } from 'zod';
import { AppError } from './app-error.js';
import { ErrorCode } from './error-codes.js';

function sendError(
	reply: FastifyReply,
	statusCode: number,
	code: string,
	message: string,
	details?: Array<{ field: string; message: string }>,
) {
	const body: Record<string, unknown> = {
		status: 'error',
		code,
		message,
	};

	if (details && details.length > 0) {
		body.details = details;
	}

	return reply.status(statusCode).send(body);
}

export function setGlobalErrorHandler(app: FastifyInstance): void {
	app.setErrorHandler((error: unknown, request: FastifyRequest, reply: FastifyReply) => {
		// 1. AppError
		if (error instanceof AppError) {
			request.log.warn({ err: error }, `AppError: ${error.code}`);
			return sendError(reply, error.statusCode, error.code, error.message, error.details);
		}

		// 2. ZodError
		if (error instanceof ZodError) {
			const details = error.issues.map((issue) => ({
				field: issue.path.join('.') || 'request',
				message: issue.message,
			}));

			return sendError(
				reply,
				400,
				ErrorCode.VALIDATION_ERROR,
				'One or more fields are invalid. Please review and try again.',
				details,
			);
		}

		// 3. Fastify validation errors
		if (isRawValidationError(error)) {
			const details = mapRawValidationIssues(error);
			return sendError(
				reply,
				400,
				ErrorCode.VALIDATION_ERROR,
				'One or more fields are invalid. Please review and try again.',
				details,
			);
		}

		// 4. JSON body parse error
		if (isJsonParseError(error)) {
			return sendError(
				reply,
				400,
				ErrorCode.BAD_REQUEST,
				'The request body contains invalid JSON.',
			);
		}

		// 5. Fastify/plugin errors with statusCode (e.g. rate-limit 429)
		if (
			error &&
			typeof error === 'object' &&
			'statusCode' in error &&
			typeof (error as Record<string, unknown>).statusCode === 'number'
		) {
			const statusCode = (error as Record<string, unknown>).statusCode as number;
			const message =
				((error as Record<string, unknown>).message as string) || 'Request error';
			return sendError(reply, statusCode, `HTTP_${statusCode}`, message);
		}

		// 6. Unknown error
		request.log.error({ err: error }, 'Unhandled error');
		return sendError(reply, 500, ErrorCode.INTERNAL_ERROR, 'An unexpected error occurred.');
	});
}

function isRawValidationError(
	error: unknown,
): error is { validation: unknown[]; validationContext?: string } {
	return (
		!!error &&
		typeof error === 'object' &&
		'statusCode' in error &&
		(error as Record<string, unknown>).statusCode === 400 &&
		'validation' in error &&
		Array.isArray((error as Record<string, unknown>).validation)
	);
}

function isJsonParseError(error: unknown): boolean {
	if (!error || typeof error !== 'object') return false;
	const e = error as Record<string, unknown>;
	return (
		e.code === 'FST_ERR_CTP_INVALID_JSON_BODY' ||
		e.code === 'FST_ERR_CTP_EMPTY_JSON_BODY' ||
		(e.statusCode === 400 &&
			typeof e.message === 'string' &&
			e.message.toLowerCase().includes('json'))
	);
}

function mapRawValidationIssues(error: {
	validation: unknown[];
}): Array<{ field: string; message: string }> {
	return (error.validation as Array<Record<string, unknown>>).map((issue) => ({
		field: String(
			issue.instancePath ??
				(issue.params as Record<string, unknown>)?.missingProperty ??
				'request',
		)
			.replace(/^\//, '')
			.replace(/\//g, '.'),
		message: String(issue.message ?? 'Invalid value.'),
	}));
}
