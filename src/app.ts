import Fastify from 'fastify';
import { fastifyAwilixPlugin } from '@fastify/awilix';
import {
	serializerCompiler,
	validatorCompiler,
	type ZodTypeProvider,
} from 'fastify-type-provider-zod';
import { appConfig } from '#config/app.js';
import { loggerConfig } from '#config/logger.js';
import { registerCors } from '#infrastructure/plugins/cors.js';
import { registerHelmet } from '#infrastructure/plugins/helmet.js';
import { registerSensible } from '#infrastructure/plugins/sensible.js';
import { registerRedis } from '#infrastructure/plugins/redis.js';
import { registerRateLimit } from '#infrastructure/plugins/rate-limit.js';
import { registerSwagger } from '#infrastructure/plugins/swagger.js';
import { registerUnderPressure } from '#infrastructure/plugins/under-pressure.js';
import { setupContainer } from '#infrastructure/di/core.js';
import { registerBaselineHealthChecks } from '#infrastructure/health/baseline.js';
import { setGlobalErrorHandler } from '#shared/errors/error-handler.js';
import { healthRoutes } from '#modules/health/presentation/health.routes.js';
// <generator:route-imports>

export async function buildApp() {
	const app = Fastify({
		logger: loggerConfig,
		trustProxy: appConfig.security.trustedProxies,
	}).withTypeProvider<ZodTypeProvider>();

	// Zod as the validation + serialization engine
	app.setValidatorCompiler(validatorCompiler);
	app.setSerializerCompiler(serializerCompiler);

	// Plugins
	await registerHelmet(app);
	await registerUnderPressure(app);
	await registerCors(app);
	await registerSensible(app);
	await registerRedis(app);
	await registerRateLimit(app);
	await registerSwagger(app);

	// DI Container
	await app.register(fastifyAwilixPlugin, {
		disposeOnClose: true,
		disposeOnResponse: false,
	});
	await setupContainer(app);

	// Health checks (baseline + module checks via marker)
	registerBaselineHealthChecks(app);

	// Global error handler
	setGlobalErrorHandler(app);
	// <generator:app-post-error-handler>

	// Routes
	await app.register(healthRoutes);
	// <generator:route-registrations>

	return app;
}
