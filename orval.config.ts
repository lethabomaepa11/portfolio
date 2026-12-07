import { defineConfig } from 'orval';

export default defineConfig({
	portfolio: {
		input: './openapi/portfolio.json',
		output: {
			client: 'fetch',
			mode: 'single',
			target: './src/lib/api/generated/portfolio.ts',
			schemas: { type: 'zod', path: './src/lib/api/generated/models' },
			override: {
				zod: { version: 4 },
				fetch: { useRuntimeFetcher: true, runtimeValidation: { errorResponses: true } }
			}
		}
	}
});
