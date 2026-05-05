import { diContainer } from '@fastify/awilix';
import { asClass, InjectionMode } from 'awilix';
import { GetHealthUseCase } from '#modules/health/application/use-cases/get-health.usecase.js';
import { HealthController } from '#modules/health/presentation/health.controller.js';
// <generator:application-imports>

export function registerApplicationContainer(): void {
	diContainer.register({
		// Health
		getHealthUseCase: asClass(GetHealthUseCase, {
			injectionMode: InjectionMode.CLASSIC,
		}).singleton(),
		healthController: asClass(HealthController, {
			injectionMode: InjectionMode.CLASSIC,
		}).singleton(),

		// <generator:application-registrations>
	});
}
