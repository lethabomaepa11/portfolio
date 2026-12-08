import { createServer } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { createRequire } from 'node:module';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.JOURNEY_PLAYWRIGHT || 'playwright-core');
const html = `<!doctype html><html><head><style>body{margin:0;background:#fbf8ef}#art{position:relative;width:640px;height:560px}</style></head><body><div id="art"></div><script type="module">
import {mount,unmount} from 'svelte';
import Illustration from '/src/lib/journey/StoryIllustration.svelte';
let app;
window.show=async key=>{
 if(app)await unmount(app);
 app=mount(Illustration,{target:document.querySelector('#art'),props:{frame:{key},progress:key==='next'?1:.4,enabled:false}});
};
window.ready=true;
</script></body></html>`;
const server = await createServer({
	configFile: false,
	server: { port: 0, host: '127.0.0.1' },
	plugins: [
		svelte({ configFile: false }),
		{
			name: 'illustration-proof',
			configureServer(s) {
				s.middlewares.use('/illustration-proof', async (_, res) => {
					res.setHeader('Content-Type', 'text/html');
					res.end(await s.transformIndexHtml('/illustration-proof', html));
				});
			}
		}
	]
});
await server.listen();
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const page = await browser.newPage({ viewport: { width: 640, height: 560 } });
const out = await mkdtemp(join(tmpdir(), 'portfolio-notebook-'));
try {
	await page.goto('http://127.0.0.1:' + server.httpServer.address().port + '/illustration-proof');
	await page.waitForFunction(() => window.ready);
	for (const key of [
		'loopy',
		'university',
		'music-player',
		'frontend-apis',
		'student',
		'hackathons',
		'mentoring',
		'backend',
		'degree',
		'graduate',
		'next'
	]) {
		await page.evaluate((key) => window.show(key), key);
		await page.locator('[data-part=storydrawing-svg]').waitFor();
		await page.screenshot({ path: join(out, key + '.png') });
	}
	console.log(out);
} finally {
	await browser.close();
	await server.close();
}
