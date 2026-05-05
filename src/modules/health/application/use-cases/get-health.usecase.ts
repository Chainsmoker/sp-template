import type {
	HealthCheckRegistry,
	HealthCheckResult,
	HealthCheckStatus,
} from '#shared/health/health-check.js';
import { aggregateStatus } from '#shared/health/health-check.js';

export interface HealthStatus {
	status: HealthCheckStatus;
	timestamp: string;
	uptime: number;
	checks: HealthCheckResult[];
}

export class GetHealthUseCase {
	constructor(private readonly healthCheckRegistry: HealthCheckRegistry) {}

	async execute(): Promise<HealthStatus> {
		const checks = await this.healthCheckRegistry.runAll();
		return {
			status: aggregateStatus(checks),
			timestamp: new Date().toISOString(),
			uptime: process.uptime(),
			checks,
		};
	}
}
