import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { createRequire } from 'node:module';
import { writeFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.JOURNEY_PLAYWRIGHT || 'playwright-core');
const html = `<!doctype html><html><head><style>body{margin:0;background:#f1eee7}canvas{display:block;width:640px;height:560px}</style></head><body><canvas></canvas><script type="module">
import {mountJourney} from '/src/lib/journey/live-scene.js';
window.ready=false;
window.controller=mountJourney(document.querySelector('canvas'),[11,22,33,44],()=>window.ready=true);
window.controller.change({chapter:'loopy',title:'First websites',subtitle:'Learning on my phone',progress:0});
window.controller.resume();
</script></body></html>`;
const server = await createServer({
	configFile: false,
	server: { port: 0, host: '127.0.0.1' },
	plugins: [
		{
			name: 'journey-proof',
			configureServer(s) {
				s.middlewares.use('/journey-proof', (_, res) => {
					res.setHeader('Content-Type', 'text/html');
					res.end(html);
				});
			}
		}
	]
});
await server.listen();
const address = server.httpServer.address();
const browser = await chromium.launch({
	channel: 'msedge',
	headless: true,
	args: [
		'--enable-webgl',
		'--use-gl=angle',
		'--use-angle=swiftshader',
		'--enable-unsafe-swiftshader'
	]
});
const page = await browser.newPage({ viewport: { width: 640, height: 560 } });
const failures = [];
page.on('pageerror', (e) => failures.push(e.message));
try {
	await page.goto('http://127.0.0.1:' + address.port + '/journey-proof');
	await page.waitForFunction(() => window.ready, { timeout: 30000 });
	const keys = [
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
	];
	const folder = resolve(process.env.JOURNEY_RENDER_DIR || 'static/journey/rendered');
	await mkdir(folder, { recursive: true });
	for (const [i, key] of keys.entries()) {
		await page.evaluate(
			({ key, i }) =>
				window.controller.change({
					chapter: key,
					title: key === 'next' ? 'Ready for more' : key,
					subtitle: '',
					progress: i / 10
				}),
			{ key, i }
		);
		// Allow authored actions, lighting and chapter transitions to settle before exporting.
		await page.waitForTimeout(key === 'next' ? 6000 : 1400);
		const data = await page.evaluate(() => window.controller.capture());
		assert.ok(data.startsWith('data:image/webp;base64,'));
		await writeFile(resolve(folder, key + '.webp'), Buffer.from(data.split(',')[1], 'base64'));
		console.log('Rendered ' + key);
	}
	assert.deepEqual(failures, []);
	await page.evaluate(() => {
		window.controller.pause();
		window.controller.dispose();
	});
} finally {
	await browser.close();
	await server.close();
}
