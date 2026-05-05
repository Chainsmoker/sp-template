import { env } from '#config/env.js';
import { buildApp } from './app.js';
// <generator:server-pre-init>

async function main() {
	const app = await buildApp();

	const signals = ['SIGINT', 'SIGTERM'] as const;
	for (const signal of signals) {
		process.on(signal, async () => {
			app.log.info(`Received ${signal}, shutting down gracefully...`);
			await app.close();
			process.exit(0);
		});
	}

	try {
		await app.listen({ port: env.PORT, host: env.HOST });
		app.log.info(`Server running at http://${env.HOST}:${env.PORT}`);
		app.log.info(`API docs at http://${env.HOST}:${env.PORT}/docs`);
	} catch (err) {
		app.log.error(err);
		process.exit(1);
	}
}

main();
