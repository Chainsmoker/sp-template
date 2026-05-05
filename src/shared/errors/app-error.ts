import { ErrorCode } from './error-codes.js';

interface FieldError {
	field: string;
	message: string;
}

export class AppError extends Error {
	public readonly code: ErrorCode;
	public readonly statusCode: number;
	public readonly details?: FieldError[];

	constructor(message: string, code: ErrorCode, statusCode: number, details?: FieldError[]) {
		super(message);
		this.name = 'AppError';
		this.code = code;
		this.statusCode = statusCode;
		this.details = details;
	}

	static validation(message: string, details: FieldError[]): AppError {
		return new AppError(message, ErrorCode.VALIDATION_ERROR, 400, details);
	}

	static badRequest(message: string): AppError {
		return new AppError(message, ErrorCode.BAD_REQUEST, 400);
	}

	static unauthorized(message = 'Authentication required.'): AppError {
		return new AppError(message, ErrorCode.UNAUTHORIZED, 401);
	}

	static forbidden(message = 'You do not have permission to perform this action.'): AppError {
		return new AppError(message, ErrorCode.FORBIDDEN, 403);
	}

	static notFound(message = 'The requested resource was not found.'): AppError {
		return new AppError(message, ErrorCode.NOT_FOUND, 404);
	}

	static rateLimited(message = 'Too many requests. Please try again later.'): AppError {
		return new AppError(message, ErrorCode.RATE_LIMITED, 429);
	}

	static upstream(message = 'An error occurred with an external service.'): AppError {
		return new AppError(message, ErrorCode.UPSTREAM_ERROR, 502);
	}

	static internal(message = 'An unexpected error occurred.'): AppError {
		return new AppError(message, ErrorCode.INTERNAL_ERROR, 500);
	}
}
