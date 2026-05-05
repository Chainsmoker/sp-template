/**
 * Status-page-style health checks. Each module (or any service) registers a
 * named check; /health runs them all in parallel and aggregates a top-level
 * status. Designed for low-config — register a fn, get latency + error
 * tracking + timeout for free.
 */

export type HealthCheckStatus = 'ok' | 'degraded' | 'down';

export interface HealthCheckResult {
	name: string;
	status: HealthCheckStatus;
	latencyMs: number;
	error?: string;
	details?: Record<string, unknown>;
}

/**
 * A check returns the status + optional error/details. The registry fills in
 * `name` and `latencyMs` automatically.
 */
export type HealthCheckFn = () => Promise<Omit<HealthCheckResult, 'name' | 'latencyMs'>>;

interface RegisteredCheck {
	name: string;
	fn: HealthCheckFn;
	timeoutMs: number;
}

export interface RegisterOptions {
	timeoutMs?: number;
}

const DEFAULT_TIMEOUT_MS = 3000;

export class HealthCheckRegistry {
	private readonly checks = new Map<string, RegisteredCheck>();

	register(name: string, fn: HealthCheckFn, opts: RegisterOptions = {}): void {
		this.checks.set(name, { name, fn, timeoutMs: opts.timeoutMs ?? DEFAULT_TIMEOUT_MS });
	}

	unregister(name: string): void {
		this.checks.delete(name);
	}

	list(): string[] {
		return Array.from(this.checks.keys());
	}

	async runAll(): Promise<HealthCheckResult[]> {
		const tasks = Array.from(this.checks.values()).map((c) => this.runOne(c));
		return Promise.all(tasks);
	}

	private async runOne(check: RegisteredCheck): Promise<HealthCheckResult> {
		const start = Date.now();
		try {
			const result = await Promise.race([check.fn(), this.timeout(check.timeoutMs)]);
			return { name: check.name, latencyMs: Date.now() - start, ...result };
		} catch (err) {
			return {
				name: check.name,
				status: 'down',
				latencyMs: Date.now() - start,
				error: err instanceof Error ? err.message : 'unknown error',
			};
		}
	}

	private timeout(ms: number): Promise<never> {
		return new Promise((_, reject) =>
			setTimeout(() => reject(new Error(`health check timed out after ${ms}ms`)), ms),
		);
	}
}

/**
 * Aggregate per-check results into a top-level status:
 * - 'down'     if any check is down
 * - 'degraded' if any check is degraded (and none down)
 * - 'ok'       otherwise (including empty registry)
 */
export function aggregateStatus(results: HealthCheckResult[]): HealthCheckStatus {
	if (results.some((r) => r.status === 'down')) return 'down';
	if (results.some((r) => r.status === 'degraded')) return 'degraded';
	return 'ok';
}
