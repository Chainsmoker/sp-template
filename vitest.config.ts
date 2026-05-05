import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';

const r = (p: string) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
	test: {
		environment: 'node',
		include: ['tests/**/*.test.ts'],
	},
	resolve: {
		alias: {
			'#config': r('./src/config'),
			'#infrastructure': r('./src/infrastructure'),
			'#modules': r('./src/modules'),
			'#shared': r('./src/shared'),
			'#container': r('./src/container'),
		},
	},
});
