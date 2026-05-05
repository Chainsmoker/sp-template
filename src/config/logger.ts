import type { FastifyLoggerOptions } from 'fastify';
import type { FastifyRequest } from 'fastify';
import type { PinoLoggerOptions } from 'fastify/types/logger.js';
import { env } from './env.js';

const reqSerializer = (req: FastifyRequest) => ({
	method: req.method,
	url: req.url,
	host: req.headers?.host,
	remoteAddress: req.socket?.remoteAddress,
	ip: req.ip,
	xff: req.headers?.['x-forwarded-for'],
	remotePort: req.socket?.remotePort,
});

const devLogger: FastifyLoggerOptions & PinoLoggerOptions = {
	level: env.LOG_LEVEL,
	serializers: { req: reqSerializer },
	transport: {
		target: 'pino-pretty',
		options: {
			colorize: true,
			translateTime: 'HH:MM:ss Z',
			ignore: 'pid,hostname',
		},
	},
};

const prodLogger: FastifyLoggerOptions & PinoLoggerOptions = {
	level: env.LOG_LEVEL,
	serializers: { req: reqSerializer },
};

export const loggerConfig = env.NODE_ENV === 'development' ? devLogger : prodLogger;
