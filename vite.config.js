import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [sveltekit()],
	// Bundle the sanitizer and its ESM-only parser together for Netlify's server function.
	ssr: { noExternal: ['sanitize-html', 'htmlparser2'] },
	optimizeDeps: { exclude: ['svelte'], include: ['lucide-svelte', 'mode-watcher'] }
});
