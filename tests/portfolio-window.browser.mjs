import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const base = process.argv[2] || 'http://127.0.0.1:5189';
const path = process.env.PORTFOLIO_TEST_BROWSER ||
	'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const profile = await mkdtemp(join(tmpdir(), 'portfolio-window-events-'));
const browser = spawn(path, [
	'--headless=new', '--disable-extensions', '--remote-debugging-port=0',
	'--user-data-dir=' + profile, 'about:blank'
], { stdio: 'ignore', windowsHide: true });
let socket;

async function until(check, label) {
	for (let i = 0; i < 100; i++) {
		try {
			const value = await check();
			if (value) return value;
		} catch {}
		await delay(100);
	}
	throw new Error('Timed out: ' + label);
}

try {
	const port = (await until(() => readFile(join(profile, 'DevToolsActivePort'), 'utf8'), 'Edge')).split('\n')[0];
	const target = await until(async () => (await (await fetch('http://127.0.0.1:' + port + '/json/list')).json()).find((entry) => entry.type === 'page' && !entry.url.startsWith('chrome-extension:')), 'browser tab');
	socket = new WebSocket(target.webSocketDebuggerUrl);
	await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
	let id = 0;
	const requests = new Map();
	socket.onmessage = ({ data }) => {
		const reply = JSON.parse(data);
		if (reply.method === 'Runtime.exceptionThrown') console.warn(reply.params.exceptionDetails.exception?.description);
		requests.get(reply.id)?.(reply);
		requests.delete(reply.id);
	};
	const cdp = (method, params) => new Promise((resolve, reject) => {
		requests.set(++id, (reply) => reply.error ? reject(reply.error) : resolve(reply.result));
		socket.send(JSON.stringify({ id, method, params }));
	});
	const ev = async (expression) => {
		const reply = await cdp('Runtime.evaluate', { expression, returnByValue: true });
		if (reply.exceptionDetails) throw new Error(reply.exceptionDetails.text);
		return reply.result.value;
	};
	const navigate = (pathname) => cdp('Page.navigate', { url: base + pathname });
	await cdp('Page.enable');
	await cdp('Page.addScriptToEvaluateOnNewDocument', { source: `
		window.shutters = [];
		new MutationObserver(records => {
			for (const record of records) for (const node of record.addedNodes) {
				if (node instanceof Element && node.matches('[data-portfolio-opening], [data-portfolio-closing]')) {
					window.shutters.push(node.hasAttribute('data-portfolio-opening') ? 'open' : 'close');
				}
			}
		}).observe(document, { childList: true, subtree: true });
	` });
	await cdp('Runtime.enable');
	await navigate('/');
	await until(() => ev("window.shutters?.includes('open')"), 'window entry animation').catch(async (error) => { console.log(await ev('JSON.stringify({url: location.href, ready: document.readyState, hidden: document.hidden, scrollY, hash: location.hash, hits: window.shutters, body: document.body?.innerText.slice(0, 180)})')); throw error; });
	await ev("scrollTo(0, document.body.scrollHeight)");
	await delay(950);
	assert.deepEqual(await ev('window.shutters'), ['open'], 'scroll does not close');
	await ev("document.querySelector('nav a[href=\"/projects\"]').click()");
	await until(() => ev("location.pathname === '/projects' && window.shutters.join() === 'open,close,open'"), 'same-tab route shutters');
	await navigate('/#experience');
	await until(() => ev("location.hash === '#experience' && document.readyState === 'complete'"), 'deep link');
	await delay(350);
	assert.deepEqual(await ev('window.shutters'), []);
	await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
	await navigate('/?motion=off');
	await until(() => ev("location.search === '?motion=off' && document.readyState === 'complete'"), 'reduced-motion page');
	await delay(350);
	assert.deepEqual(await ev('window.shutters'), []);
	console.log('Verified window opening, same-tab route closing/reopening, no scroll close, and deep-link/reduced-motion opt-outs.');
} finally {
	socket?.close();
	browser.kill();
}
