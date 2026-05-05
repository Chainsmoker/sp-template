import 'fastify';

declare module 'fastify' {
	interface FastifyRequest {
		accessToken?: string;
		user?: {
			id: string;
			email: string;
			[key: string]: unknown;
		};
	}
}
