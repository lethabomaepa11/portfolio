import assert from 'node:assert/strict';
import http from 'node:http';
import { pathToFileURL } from 'node:url';
import { spawn } from 'node:child_process';
import { readFile, mkdtemp, writeFile } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';
import { tmpdir } from 'node:os';
const out = await mkdtemp(join(tmpdir(), 'studio-layout-'));
const browserPath =
	process.env.DESIGNER_TEST_BROWSER ||
	'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const initialDesign = {
	palette: { light: '#075fc3', dark: '#80bbff' },
	topics: [{ title: 'Public topic', detail: 'Original description' }],
	pages: {
		home: ['intro', 'work', 'projects', 'experience', 'exploring', 'about', 'contact'].map(
			(type) => ({
				id: type,
				type,
				...(type === 'exploring' ? { heading: 'Currently exploring' } : {})
			})
		)
	}
};
const designRow = {
	draft: structuredClone(initialDesign),
	published: null,
	revision: '00000000-0000-4000-8000-000000000001'
};
const project = {
	id: 1,
	slug: 'mosaic',
	title: 'Mosaic',
	description: 'A toolkit for building business applications.',
	technologies: ['SvelteKit']
};
const habits = {
	id: 3,
	slug: 'compoundhabits',
	title: 'CompoundHabits',
	description: 'Personal fixture'
};
const other = {
	id: 2,
	slug: 'notes',
	title: 'Internal notes',
	description: 'A fixture record.',
	confidential: true
};
const resume = 'https://studio-fixture.supabase.co/storage/v1/object/public/files/resume.pdf';
const info = { resume, about: 'Sample profile notes.', headline: 'Software Engineer' };
const managed = {
	work: [
		{
			id: 'boxfusion',
			draft: {
				title: 'Audited delivery',
				organization: 'Demo Employer',
				dates: '2026',
				summary: 'Published work description',
				sortOrder: 0,
				role: 'Graduate engineer',
				contributions: []
			},
			updated_at: '2026-12-07T00:00:00.000Z'
		}
	],
	experience: [
		{
			id: 'first-role',
			draft: {
				title: 'Demo role',
				category: 'Employment',
				organization: 'Demo Employer',
				dates: '2026',
				description: 'Published experience',
				proof: '',
				sortOrder: 0
			},
			updated_at: '2026-12-07T00:00:00.000Z'
		}
	]
};
for (const list of Object.values(managed))
	for (const item of list) item.published = structuredClone(item.draft);
const upstream = globalThis.fetch;
globalThis.fetch = async (input, init) => {
	const href = input instanceof Request ? input.url : String(input);
	if (href.startsWith('https://studio-fixture.supabase.co/')) {
		if (href.includes('/rpc/verify_editor_session')) return Response.json(true);
		if (href.includes('/rest/v1/projects')) return Response.json([project, habits, {id:4,slug:'competitionos'}, {id:5,slug:'mosaictalent'}, other]);
		if (href.includes('/rest/v1/info')) return Response.json([info]);
		if (href.includes('/rest/v1/portfolio_profile_copy'))
			return Response.json({ code: 'PGRST205' }, { status: 404 });
		if (href.includes('/rest/v1/portfolio_design')) {
			const q = new URL(href).searchParams;
			if (q.has('revision') && q.get('revision') !== 'eq.' + designRow.revision)
				return Response.json([]);
			if ((init?.method ?? input?.method) === 'PATCH') {
				Object.assign(designRow, JSON.parse(init?.body ?? (await input.text())));
				return Response.json(designRow);
			}
			return Response.json([
				Object.fromEntries(
					q
						.get('select')
						.split(',')
						.map((k) => [k, designRow[k]])
				)
			]);
		}
		if (href.includes('/rest/v1/portfolio_')) {
			const kind = href.includes('portfolio_work_entries') ? 'work' : 'experience';
			return Response.json(managed[kind].map(({ id, published }) => ({ id, published })));
		}
		return Response.json([]);
	}
	return upstream(input, init);
};
process.env.PUBLIC_SUPABASE_URL = 'https://studio-fixture.supabase.co';
process.env.PUBLIC_SUPABASE_ANON_KEY = 'mock-key';
delete process.env.SUPABASE_SERVICE_ROLE_KEY;
const { default: render } = await import(
	pathToFileURL(resolve('.netlify/functions-internal/sveltekit-render.mjs')).href
);
const mime = {
	'.js': 'application/javascript',
	'.css': 'text/css',
	'.svg': 'image/svg+xml',
	'.png': 'image/png',
	'.jpg': 'image/jpeg',
	'.json': 'application/json',
	'.woff2': 'font/woff2'
};
const root = resolve('build') + sep;
const web = http.createServer(async (req, res) => {
	try {
		const url = new URL(req.url, 'http://' + req.headers.host);
		if (url.pathname === '/canvas-test') {
			res.writeHead(200, { 'content-type': 'text/html' });
			res.end(
				'<!doctype html><meta charset="utf-8"><script>window.canvasEvents=[];addEventListener("message",e=>{if(e.origin===location.origin&&e.source===document.querySelector("iframe").contentWindow)window.canvasEvents.push(e.data);});</script><iframe title="test canvas" width="390" height="860" src="/?studioCanvas=1&channel=5c19f933-b540-4941-8844-333667d0cbbd"></iframe>'
			);
			return;
		}

		if (url.pathname === '/api/editor/projects' && req.method === 'GET') {
			res.writeHead(200, { 'Content-Type': 'application/json' });
			return res.end(
				JSON.stringify({
					projects: [project, other],
					publicProjectIds: [1],
					info,
					skills: [{ id: 1, skill: 'Svelte' }]
				})
			);
		}

		if (url.pathname === '/api/editor/content') {
			res.setHeader('Content-Type', 'application/json');
			if (req.method === 'GET')
				return res.end(JSON.stringify({ configured: true, entries: managed }));
			let raw = '';
			for await (const chunk of req) raw += chunk;
			const body = JSON.parse(raw);
			const entry = managed[body.kind].find((e) => e.id === body.id);
			if (body.action === 'save') entry.draft = structuredClone(body.draft);
			if (body.action === 'publish') entry.published = structuredClone(entry.draft);
			if (body.action === 'unpublish') entry.published = null;
			entry.updated_at = new Date().toISOString();
			return res.end(JSON.stringify({ entry }));
		}
		const file = resolve('build', '.' + url.pathname);
		const mediaType =
			mime[extname(file)] ?? { '.mp4': 'video/mp4', '.webp': 'image/webp', '.woff2': 'font/woff2' }[extname(file)];
		if (file.startsWith(root) && mediaType) {
			const bytes = await readFile(file).catch(() => null);
			if (bytes) {
				res.writeHead(200, { 'Content-Type': mediaType });
				return res.end(bytes);
			}
		}
		const headers = new Headers(req.headers);
		let payload = '';
		for await (const chunk of req) payload += chunk;
		const response = await render(
			new Request(url, { method: req.method, headers, body: payload || undefined }),
			{ ip: '127.0.0.1' }
		);
		res.writeHead(response.status, Object.fromEntries(response.headers));
		res.end(Buffer.from(await response.arrayBuffer()));
	} catch (error) {
		res.writeHead(500);
		res.end(String(error));
	}
});
await new Promise((r) => web.listen(0, '127.0.0.1', r));
const base = 'http://127.0.0.1:' + web.address().port;
const child = spawn(
	browserPath,
	[
		'--headless',
		'--disable-gpu',
		'--no-first-run',
		'--disable-background-networking',
		'--remote-debugging-port=0',
		'--remote-debugging-address=127.0.0.1',
		'--user-data-dir=' + join(out, 'edge'),
		'about:blank'
	],
	{ windowsHide: true, stdio: 'ignore' }
);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function until(fn, label) {
	for (let i = 0; i < 225; i++) {
		const v = await fn().catch(() => null);
		if (v) return v;
		await sleep(140);
	}
	throw new Error('Timed out: ' + label);
}
let ws;
try {
	const debug = await until(
		() => readFile(join(out, 'edge', 'DevToolsActivePort'), 'utf8'),
		'starting local Edge'
	);
	const port = debug.split(/\r?\n/)[0];
	const pages = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json();
	ws = new WebSocket(pages.find((p) => p.type === 'page').webSocketDebuggerUrl);
	await new Promise((r, j) => {
		ws.addEventListener('open', r, { once: true });
		ws.addEventListener('error', j, { once: true });
	});
	let id = 0;
	const pending = new Map();
	const exceptions = [];
	ws.addEventListener('message', (e) => {
		const c = JSON.parse(e.data);
		if (c.method === 'Runtime.exceptionThrown')
			exceptions.push(
				c.params.exceptionDetails.exception?.description ?? c.params.exceptionDetails.text
			);
		const item = pending.get(c.id);
		if (!item) return;
		pending.delete(c.id);
		c.error ? item[1](new Error(c.error.message)) : item[0](c.result);
	});
	const send = (method, params = {}) =>
		new Promise((r, j) => {
			const n = ++id;
			pending.set(n, [r, j]);
			ws.send(JSON.stringify({ id: n, method, params }));
		});
	const js = async (expression) =>
		(await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result
			?.value;
	await send('Runtime.enable');
	await send('Network.enable');
	await send('Network.setBlockedURLs', {
		urls: ['*unpkg.com*', '*studio-fixture.supabase.co*', '*netlify.app*']
	});
	await send('Page.enable');
	const channel = '5c19f933-b540-4941-8844-333667d0cbbd';
	const canvasPath = '/?studioCanvas=1&channel=' + channel;
	const anonymous = await fetch(base + canvasPath);
	assert.equal(anonymous.status, 401);
	// Cached or nested canvas URLs must still request the origin-root fallback icon.
	const fallbackPath = '/favicon.png';
	const icon = await fetch(base + fallbackPath);
	assert.equal(icon.status, 200, 'root PNG fallback exists');
	assert.match(icon.headers.get('content-type') ?? '', /image\/png/i);
	assert.match(anonymous.headers.get('cache-control') ?? '', /no-store/);
	await send('Network.setBypassServiceWorker', { bypass: true });
	await send('Network.setCookie', {
		name: 'portfolio_editor_session',
		value: 'a'.repeat(64),
		url: base,
		path: '/',
		secure: true,
		httpOnly: true,
		sameSite: 'Strict'
	});
	await send('Page.navigate', { url: base + '/canvas-test' });
	await until(
		() => js("window.canvasEvents?.some(e=>e.kind==='ready')"),
		'canvas real route ready handshake'
	);
	assert.equal(await js("document.querySelector('iframe').contentWindow.innerWidth"), 390);
	assert.equal(
		await js(
			"!!document.querySelector('iframe').contentDocument.querySelector('#professional-work')"
		),
		true
	);
	assert.deepEqual(
		await js(
			"(()=>{const d=document.querySelector('iframe').contentDocument;return [!!d.querySelector('#experience [data-journey-scene] canvas, #experience [data-part=storydrawing-svg]'),!!d.querySelector('[data-portfolio-opening]'),!!d.querySelector('[data-portfolio-closing]')];})()"
		),
		[true, false, false]
	);
	const changed = structuredClone(initialDesign);
	changed.topics[0].title = 'Live unsaved preview topic';
	changed.pages.home.splice(1, 0, changed.pages.home.splice(4, 1)[0]);
	const message = {
		scope: 'portfolio-canvas',
		channel,
		kind: 'design',
		design: changed,
		selectedId: 'exploring',
		viewportTheme: 'dark'
	};
	const post = (message) =>
		js(
			"document.querySelector('iframe').contentWindow.postMessage(" +
				JSON.stringify(message) +
				',location.origin)'
		);
	await post({ ...message, channel: '2b9acc0e-4d23-4350-a3ae-41d703128ac4' });
	await sleep(300);
	assert.notEqual(
		await js(
			"document.querySelector('iframe').contentDocument.querySelector('#ai summary').textContent"
		),
		changed.topics[0].title
	);
	await post(message);
	await until(
		() =>
			js(
				"document.querySelector('iframe').contentDocument.querySelector('#ai summary')?.textContent==='Live unsaved preview topic'"
			),
		'preview draft renders real section'
	);
	assert.equal(
		await js(
			"document.querySelector('iframe').contentDocument.documentElement.classList.contains('dark')"
		),
		true
	);
	assert.equal(await js("document.documentElement.classList.contains('dark')"), false);
	assert.equal(
		await until(
			() =>
				js(
					"document.querySelector('iframe').contentDocument.querySelector('[data-portfolio-selected]')?.dataset.portfolioBlock === 'exploring'"
				),
			'selection outline settles'
		),
		true
	);
	await js(
		"document.querySelector('iframe').contentDocument.querySelector('[data-portfolio-block=intro] a').click()"
	);
	await until(
		() => js("window.canvasEvents.some(e=>e.kind==='select'&&e.id==='intro')"),
		'select access without site navigation'
	);
	assert.ok(
		(await js("document.querySelector('iframe').contentWindow.location.search")).includes(
			'studioCanvas=1'
		)
	);
	await js(
		"(()=>{const f=document.querySelector('iframe');const w=f.contentWindow; const d=f.contentDocument;const transfer=new w.DataTransfer(); d.querySelector('[data-portfolio-grip]').dispatchEvent(new w.DragEvent('dragstart',{bubbles:true,dataTransfer:transfer}));d.querySelector('[data-portfolio-block=about]').dispatchEvent(new w.DragEvent('drop',{bubbles:true,dataTransfer:transfer,cancelable:true}));})()"
	);
	await until(
		() => js("window.canvasEvents.some(e=>e.kind==='move'&&e.from==='intro'&&e.to==='about')"),
		'canvas drag and drop'
	);
	for (const path of ['/', '/projects', '/skills', '/experience', '/services', '/contact']) {
		const response = await fetch(base + path);
		assert.equal(response.status, 200, path);
		const markup=await response.text();
 assert.match(markup,/data-part="site-brand"/);
 assert.equal((markup.match(/<h1\b/g)||[]).length,1,path+' primary heading');
	}

 const listing=await (await fetch(base+'/projects')).text();
 assert.match(listing,/Used for a company tournament/);
 assert.match(listing,/Being refocused/);
 assert.match(listing,/headingfigure-svg/);
 await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});
 await send('Page.navigate',{url:base+'/projects'});
 await until(()=>js("!!document.querySelector('[data-part=headingfigure-svg]')"),'seated projects accent renders');
 assert.ok(await js("document.querySelector('#main-content input[type=search]').getBoundingClientRect().width>250"),'mobile project search keeps a readable width');
 await js("(()=>{const input=document.querySelector('#main-content input[type=search]');input.value='competition';input.dispatchEvent(new Event('input',{bubbles:true}))})()");
 await until(()=>js("document.querySelectorAll('[data-part=casestudycard-article]').length===1"),'project search matches the used project');
 assert.ok((await js("document.querySelector('[data-part=casestudycard-h3]').textContent")).includes('Competition'));
 await js("(()=>{const input=document.querySelector('#main-content input[type=search]');input.value='no such project';input.dispatchEvent(new Event('input',{bubbles:true}))})()");
 await until(()=>js("!!document.querySelector('[data-part=projects-no-results]')"),'empty search result is explained');
 await send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
	const mediaPage = await (await fetch(base + '/projects/compoundhabits')).text();
	assert.match(mediaPage, /projects\/compoundhabits\/overview.png/);
	assert.match(mediaPage, /projects\/compoundhabits\/reading.mp4/);
	assert.match(mediaPage, /projects\/compoundhabits\/confidence.mp4/);
	assert.match(mediaPage, /preload="none"/);
	assert.ok(!mediaPage.includes('autoplay'));
	for (const asset of [
		'overview.png',
		'reading.mp4',
		'confidence.mp4',
		'reading-poster.png',
		'confidence-poster.png'
	]) {
		const response = await fetch(base + '/projects/compoundhabits/' + asset);
		assert.equal(response.status, 200, asset);
		assert.ok((await response.arrayBuffer()).byteLength > 0, asset);
	}

	assert.equal((await fetch(base + '/projects/betterbudgets/website.png')).status, 200);
	await send('Page.navigate', { url: base + '/projects/compoundhabits' });
	await until(() => js("document.querySelectorAll('video').length===2"), 'project videos render');
	await js("document.querySelectorAll('video').forEach(v=>v.load())");
	await until(
		() => js("[...document.querySelectorAll('video')].every(v=>v.readyState>=1&&v.videoWidth>0)"),
		'both campaign videos decode'
	);
	await until(
		() => js("document.querySelector('.case-study-detail__media img')?.naturalWidth>0"),
		'project screenshot loads'
	);

await until(()=>js("!document.querySelector('[data-portfolio-opening]')"),'opening transition completes');
 await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
 await js("document.querySelector('.project-videos').scrollIntoView({block:'start'})");
 await send('Page.captureScreenshot', { format: 'png' }).then(({ data }) =>
		writeFile(join(out, 'project-media-desktop.png'), Buffer.from(data, 'base64'))
	);
	await send('Emulation.setDeviceMetricsOverride', {
		width: 390,
		height: 844,
		deviceScaleFactor: 1,
		mobile: false
	});
	assert.equal(await js('document.documentElement.scrollWidth<=innerWidth'), true);
	assert.equal(
		await js(
			"getComputedStyle(document.querySelector('.video-grid')).gridTemplateColumns.split(' ').length"
		),
		1
	);
	await send('Page.captureScreenshot', { format: 'png' }).then(({ data }) =>
		writeFile(join(out, 'project-media-mobile.png'), Buffer.from(data, 'base64'))
	);
	console.log(
		'Verified screenshot, both decoded campaign videos, manual playback and mobile media layout. Media previews: ' +
			out
	);

	const publicHtml = await (await fetch(base)).text();
	assert.ok(!publicHtml.includes('Live unsaved preview topic'));
	assert.ok(!publicHtml.includes('data-portfolio-block='));

	await send('Emulation.setDeviceMetricsOverride', {
		width: 1440,
		height: 900,
		deviceScaleFactor: 1,
		mobile: false
	});

 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
 await js("sessionStorage.removeItem('portfolio-hiring-peek')");
 const peekStart=Date.now();
 await send('Page.navigate',{url:base+'/experience'});
 await until(()=>js("!!document.querySelector('[data-journey-row=next]')"),'open story ending renders');
 await js("document.querySelector('[data-journey-row=next]').scrollIntoView({block:'center',behavior:'instant'})");
 await until(()=>js("document.querySelector('[data-journey-scene]')?.dataset.journeyScene==='next'"),'reduced-motion story follows the reader to the ending');
 await until(()=>js("!!document.querySelector('[data-part=storydrawing-svg]')"),'2D ending renders');
 assert.equal(await js("document.querySelector('[data-story-style]').dataset.storyStyle"),'illustrated');
 assert.equal(await js("document.querySelector('[data-part=experience-ending-title]').textContent"),'Still curious. Ready for more.');
 assert.equal(await js("document.querySelector('[data-part=experience-ending-link]').getAttribute('href')"),'/contact');
 assert.equal(await js("!!document.querySelector('[data-part=livejourney-canvas].has-frame')"),false);
 await send('Page.captureScreenshot',{format:'png'}).then(({data})=>writeFile(join(out,'story-ending.png'),Buffer.from(data,'base64')));

 await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});
 await js("document.querySelector('[data-journey-row=next]').scrollIntoView({block:'center',behavior:'instant'})");
 assert.equal(await js('document.documentElement.scrollWidth<=innerWidth'),true);
 await send('Page.captureScreenshot',{format:'png'}).then(({data})=>writeFile(join(out,'story-ending-mobile.png'),Buffer.from(data,'base64')));
 await send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});


 await until(()=>js("!!document.querySelector('[data-part=storydrawing-svg]')"),'alternate illustrated story appears');
 assert.equal(await js("!!document.querySelector('[data-part=livejourney-canvas]')"),false);
 assert.equal(await js("getComputedStyle(document.querySelector('[data-part=storydrawing-svg] .eyes')).animationName"),'none');
 await send('Page.captureScreenshot',{format:'png'}).then(({data})=>writeFile(join(out,'story-notebook-ending.png'),Buffer.from(data,'base64')));
 await send('Emulation.setEmulatedMedia',{features:[]});
 await until(()=>js("document.querySelector('[data-part=storydrawing-root]').classList.contains('animated')"),'illustrated motion enables when permitted');
 await js("document.querySelector('[data-part=storydrawing-pause]').click()");
 assert.equal(await js("document.querySelector('[data-part=storydrawing-root]').classList.contains('animated')"),false);
 assert.equal(await js("!!document.querySelector('[data-part=livejourney-canvas]')"),false);


 assert.equal(await js("!!document.querySelector('[data-part=hiringpeek-root]')"),false);
 await until(()=>js("!!document.querySelector('[data-part=hiringpeek-root]')"),'hiring enquiry waits for visible reading time');
 assert.ok(Date.now()-peekStart>=19_500);
 assert.equal(await js("document.querySelector('[data-part=hiringpeek-question]').textContent"),'Are you hiring for junior roles?');
 assert.equal(await js("sessionStorage.getItem('portfolio-hiring-peek')"),'shown');
 await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});
 assert.equal(await js('document.documentElement.scrollWidth<=innerWidth'),true);
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
 await send('Page.captureScreenshot',{format:'png'}).then(({data})=>writeFile(join(out,'hiring-peek-mobile.png'),Buffer.from(data,'base64')));
 await js("document.querySelector('[data-part=hiringpeek-dismiss]').click()");
 assert.equal(await js("!!document.querySelector('[data-part=hiringpeek-root]')"),false);
 await send('Page.navigate',{url:base+'/skills'});
 await until(()=>js("!!document.querySelector('main')"),'visit continues after dismissal');
 assert.equal(await js("!!document.querySelector('[data-part=hiringpeek-root]')"),false);
 await send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
 await send('Emulation.setEmulatedMedia',{features:[]});
 console.log('Verified 20-second hiring delay, mobile fit, dismissal and visit persistence.');
  console.log('Verified open ending, contact link and matching reduced-motion artwork. Story preview: '+out);
	await send('Page.navigate', { url: base + '/editor' });
	await until(
		() =>
			js(
				"(()=>{const iframe=document.querySelector('iframe[title=\"Live portfolio design canvas\"]');if(location.pathname==='/editor/design'&&iframe)return true;if(location.pathname==='/editor'){const node=[...document.querySelectorAll('button')].find(el=>el.textContent.trim()==='Design');node?.click();}return false;})()"
			),
		'dedicated designer route'
	);
	await until(
		() =>
			js(
				"!!document.querySelector('iframe').contentDocument?.querySelector('#ai summary') && !document.querySelector('.canvas-loading')"
			),
		'integrated designer loads real home canvas'
	);
	await js(
		"document.querySelector('iframe').contentDocument.querySelector('[data-part=site-brand]').click()"
	);
	await until(
		() => js("!!document.querySelector('.visual-inspector input[type=number]')"),
		'shared brand inspector'
	);
	await js(
		"(()=>{const el=[...document.querySelectorAll('.visual-inspector label')].find(x=>x.textContent.trim()==='font size').querySelector('input');el.value='31';el.dispatchEvent(new Event('change',{bubbles:true}))})()"
	);
	await until(
		() =>
			js(
				"(()=>{const f=document.querySelector('iframe');return f.contentWindow.getComputedStyle(f.contentDocument.querySelector('[data-part=site-brand]')).fontSize==='31px'})()"
			),
		'live component styling'
	);
	await js("document.querySelector('button[aria-label=Undo]').click()");
	await until(
		() =>
			js(
				"!document.querySelector('iframe').contentDocument.head.innerHTML.includes('31px!important')"
			),
		'undo component style'
	);

 await js("document.querySelector('button[aria-label=\"Show page settings\"]')?.click()");
 await until(()=>js("!!document.getElementById('hiring-target-role')"),'hiring prompt settings available');
 await js("(()=>{const input=document.getElementById('hiring-target-role');input.value='graduate';input.dispatchEvent(new Event('change',{bubbles:true}))})()");
 await until(()=>js("document.querySelector('iframe').contentDocument.querySelector('[data-part=hiringpeek-question]')?.textContent.includes('graduate roles')"),'target role updates the shared preview');
 await js("document.querySelector('button[aria-label=Undo]').click()");
 await until(()=>js("document.querySelector('iframe').contentDocument.querySelector('[data-part=hiringpeek-question]')?.textContent.includes('junior roles')"),'undo restores role wording');
	const pickZoom = (value) =>
		js(
			"(()=>{const el=document.querySelector('#designer-zoom');el.value=" +
				JSON.stringify(value) +
				";el.dispatchEvent(new Event('change',{bubbles:true}));})()"
		);
	await pickZoom('100');
	await until(
		() =>
			js(
				"document.querySelector('iframe').style.transform==='scale(1)' && document.querySelector('iframe').contentWindow.innerWidth===1440"
			),
		'100 percent zoom without changing the real desktop viewport'
	);
	await pickZoom('fit');
	await until(
		() => js("document.querySelector('iframe').style.transform!=='scale(1)'"),
		'fit restores scaled artboard'
	);
	await js(
		"[...document.querySelectorAll('.layer-name')].find(el=>el.textContent.trim()==='Contact').click()"
	);
	await until(
		() =>
			js(
				"(()=>{const frame=document.querySelector('iframe'); return frame.contentWindow.scrollY>240 && frame.contentDocument.querySelector('[data-portfolio-selected]')?.dataset.portfolioBlock==='contact';})()"
			),
		'selecting a layer reveals it in the private canvas'
	);
	assert.equal(await js('window.scrollY'), 0);
	console.log(
		'Verified native desktop viewport, zoom, and locate layer without scrolling the outer designer.'
	);

	const initialText = await js(
		"document.querySelector('iframe').contentDocument.querySelector('#ai summary').textContent"
	);
	await js("document.querySelector('iframe').contentDocument.querySelector('#ai summary').click()");
	await until(
		() => js("!!document.querySelector('#inspector-topic-0')"),
		'select actual canvas section and open inspector'
	);
	await js(
		"(()=>{const el=document.querySelector('#inspector-topic-0');el.value='Edited only in this designer';el.dispatchEvent(new Event('input',{bubbles:true}));})()"
	);
	await until(
		() =>
			js(
				"document.querySelector('iframe').contentDocument?.querySelector('#ai summary')?.textContent==='Edited only in this designer'"
			),
		'new inspector values appear on real portfolio live'
	);
	const publicHtmlAfter = await (await fetch(base)).text();
	assert.ok(!publicHtmlAfter.includes('Edited only in this designer'));
	assert.ok(initialText);
	console.log(
		'Integrated designer: Editor > Design navigates, real Home canvas loads, clicking Currently exploring opens its inspector, and changing a topic updates the iframe only.'
	);

	const layoutOrder = () =>
		js(
			`Array.from(document.querySelector('iframe').contentDocument.querySelectorAll('[data-portfolio-block]'), el => el.dataset.portfolioBlock).join(',')`
		);
	const homeOrder = await layoutOrder();
	const [homeFirst, homeSecond, ...homeRest] = homeOrder.split(',');
	assert.equal(homeFirst, 'intro');
	assert.ok(homeSecond);
	const openLayout = (key) =>
		js(
			`(()=>{let el=document.querySelector('#canvas-page');el.value='${key}';el.dispatchEvent(new Event('change',{bubbles:true}));})()`
		);
	const profileLoaded = () =>
		js(
			`document.querySelector('iframe').contentWindow.location.search.includes('view=profile') && !document.querySelector('.canvas-loading')`
		);
	await openLayout('home-profile');
	await until(profileLoaded, 'actual profile variant canvas');
	assert.equal(await layoutOrder(), homeOrder);
	const moveProfileLayer = () =>
		js(
			`document.querySelector('.visual-layer-list li:nth-child(2) button[aria-label^="Move"][aria-label$="up"]').click()`
		);
	const changedOrder = [homeSecond, homeFirst, ...homeRest].join(',');
	await moveProfileLayer();
	await until(async () => (await layoutOrder()) === changedOrder, 'profile only reorder');
	await js(
		`[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Follow Home layout').click()`
	);
	await until(async () => (await layoutOrder()) === homeOrder, 'profile inherits Home again');
	await moveProfileLayer();
	await until(
		async () => (await layoutOrder()) === changedOrder,
		'profile layout can separate again'
	);
	await openLayout('home');
	await until(
		() =>
			js(
				`!document.querySelector('iframe').contentWindow.location.search.includes('view=profile') && !document.querySelector('.canvas-loading')`
			),
		'Home canvas reopens'
	);
	assert.equal(await layoutOrder(), homeOrder);
	console.log('Verified independent Profile reorder and reset against the real canvas.');

	await js('document.querySelector(\'button[aria-label="Phone viewport"]\').click()');
	await until(
		() => js("document.querySelector('iframe').contentWindow.innerWidth===390"),
		'phone viewport uses native 390px media queries'
	);
	await js('document.querySelector(\'button[aria-label="Preview dark mode"]\').click()');
	await until(
		() =>
			js(
				"document.querySelector('iframe').contentDocument.documentElement.classList.contains('dark')"
			),
		'preview theme toolbar'
	);
	await js(
		"(()=>{let el=document.querySelector('#canvas-page');el.value='about';el.dispatchEvent(new Event('change',{bubbles:true}));})()"
	);
	await until(
		() =>
			js(
				"document.querySelector('iframe').contentWindow.location.pathname==='/about' && !document.querySelector('.canvas-loading')"
			),
		'real About route selector'
	);
	await js('document.querySelector(\'button[aria-label="Add component"]\').click()');
	await js(
		"[...document.querySelectorAll('.visual-library button')].find(el=>el.querySelector('strong').textContent==='Text section').click()"
	);
	await until(
		() => js("!!document.querySelector('#inspector-binding')"),
		'registered component has a text binding'
	);
	const apiProfile = await (await fetch(base + '/api/portfolio')).json();
	await js(
		"(()=>{let el=document.querySelector('#inspector-binding');el.value='profile-about';el.dispatchEvent(new Event('change',{bubbles:true}));})()"
	);
	await until(
		() =>
			js(
				"(()=>{const d=document.querySelector('iframe').contentDocument;return [...d.querySelectorAll('[data-portfolio-block-type=text] p')].some(el=>el.textContent.trim()===" +
					JSON.stringify(apiProfile.info.about.trim()) +
					');})()'
			),
		'allowlisted About field renders in real reusable section'
	);
	await js('document.querySelector(\'button[aria-label="Undo"]\').click()');
	await until(
		() => js("document.querySelector('#inspector-binding')?.value==='manual'"),
		'Undo restores previous allowed data source'
	);
	await js('document.querySelector(\'button[aria-label="Redo"]\').click()');
	await until(
		() => js("document.querySelector('#inspector-binding')?.value==='profile-about'"),
		'Redo restores data source'
	);
	assert.ok(apiProfile.info.headline.trim(), 'public API includes a headline');
	await js(`(()=>{const el=document.querySelector('#inspector-binding');el.value='profile-headline';el.dispatchEvent(new Event('change',{bubbles:true}));})()`);
	await until(() => js(`[...document.querySelector('iframe').contentDocument.querySelectorAll('[data-portfolio-block-type="text"] p')].some(el=>el.textContent.trim()===${JSON.stringify(apiProfile.info.headline.trim())})`), 'allowlisted headline renders from the public API');

	await js(
		"(()=>{const e=document.querySelector('#inspector-surface');e.value='bordered';e.dispatchEvent(new Event('change',{bubbles:true}));})()"
	);
	await js(
		"(()=>{const e=document.querySelector('#inspector-spacing');e.value='large';e.dispatchEvent(new Event('change',{bubbles:true}));})()"
	);
	await until(
		() =>
			js(
				"!!document.querySelector('iframe').contentDocument.querySelector('[data-portfolio-block-type=text].bordered-surface.large-space')"
			),
		'section appearance changes real frame'
	);
	await js('document.querySelector(\'button[aria-label="Move New section up"]\').click()');
	await until(
		() =>
			js(
				"(()=>{const ids=[...document.querySelector('iframe').contentDocument.querySelectorAll('[data-portfolio-block]')].map(e=>e.dataset.portfolioBlockType);return ids[0]==='text'&&ids[1]==='page-content';})()"
			),
		'registered section moves before native About'
	);
	await js('document.querySelector(\'button[aria-label="Move Education up"]\').click()');
	await until(
		() =>
			js(
				"(()=>{const d=document.querySelector('iframe').contentDocument; const a=d.querySelector('[data-portfolio-block=education]'); const b=d.querySelector('[data-portfolio-block=page-content]'); return !!a?.querySelector('h2') && !!(a.compareDocumentPosition(b)&4);})()"
			),
		'education layer moves independently in the real About route'
	);
	await js('window.confirm=()=>true');
	const button = (label) =>
		"[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===" +
		JSON.stringify(label) +
		')';
	await js(button('Save draft') + '.click()');
	await until(
		() =>
			js(
				"document.querySelector('.visual-message[role=status]')?.textContent.includes('Draft saved')"
			),
		'save authenticated draft'
	);
	const privateAbout = await (await fetch(base + '/about')).text();
	assert.doesNotMatch(privateAbout, /bordered-surface/);
	await js(button('Publish') + '.click()');
	await until(
		() =>
			js(
				"document.querySelector('.visual-message[role=status]')?.textContent.includes('published')"
			),
		'publish authenticated design'
	);
	const published = await (await fetch(base + '/api/portfolio')).json();
	assert.equal(published.design.pages.home[0].id, 'intro');
	assert.equal(published.design.pages['home-profile'][0].id, homeSecond);
	assert.deepEqual(
		published.design.pages.about.map((b) => b.type),
		['text', 'route-section', 'page-content', 'route-section', 'route-section']
	);
	assert.equal(published.design.pages.about[0].surface, 'bordered');
	assert.equal(published.design.pages.about[0].binding, 'profile-headline');
	assert.equal(published.info.resume, resume);
	const publishedAbout = await (await fetch(base + '/about')).text();
	assert.match(publishedAbout, /bordered-surface/);
	assert.ok(publishedAbout.includes(apiProfile.info.headline), 'published page renders the bound headline');
	assert.equal(published.design.pages.about[1].id, 'education');
	assert.ok(
		publishedAbout.indexOf(apiProfile.info.degree) <
			publishedAbout.indexOf('About ' + apiProfile.info.name),
		'public native order follows the published layout'
	);
	assert.doesNotMatch(publishedAbout, /data-portfolio-block=/);
	console.log(
		'Verified visual section styles, inner-page reorder, draft privacy, publish and stable CV.'
	);

	await send('Page.captureScreenshot', { format: 'png' }).then(({ data }) =>
		writeFile(join(out, 'visual-designer-desktop.png'), Buffer.from(data, 'base64'))
	);
	await send('Emulation.setDeviceMetricsOverride', {
		width: 390,
		height: 844,
		deviceScaleFactor: 1,
		mobile: true
	});
	assert.equal(await js('document.documentElement.scrollWidth<=innerWidth+1'), true);
	await js(
		"[...document.querySelectorAll('.visual-mobile button')].find(el=>el.textContent.trim()==='Inspector').click()"
	);
	await until(
		() => js("getComputedStyle(document.querySelector('.visual-inspector')).display!=='none'"),
		'mobile inspector panel reachable'
	);
	console.log(
		'Verified 390px device controls, local dark theme, real About route, generated profile binding, undo/redo, and mobile inspector.'
	);
	console.log('Visual fixture screenshot:', join(out, 'visual-designer-desktop.png'));

	await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
	const frameDoc = "document.querySelector('iframe').contentDocument";
	const field = (id, value) => `(()=>{const el=document.querySelector('#${id}');el.value=${JSON.stringify(value)};el.dispatchEvent(new Event('change',{bubbles:true}));})()`;
	await js(`document.querySelector('[aria-label="Add component"]').click()`);
	await until(() => js(`[...document.querySelectorAll('.visual-library strong')].some(el=>el.textContent==='Button')`), 'button in palette');
	await js(`(()=>{const button=[...document.querySelectorAll('.visual-library button')].find(el=>el.querySelector('strong')?.textContent==='Button');const dt=new DataTransfer();button.dispatchEvent(new DragEvent('dragstart',{bubbles:true,dataTransfer:dt}));const target=${frameDoc}.querySelector('[data-portfolio-block="page-content"]');target.dispatchEvent(new DragEvent('dragover',{bubbles:true,dataTransfer:dt}));target.dispatchEvent(new DragEvent('drop',{bubbles:true,dataTransfer:dt}));})()`);
	await until(() => js(`Boolean(${frameDoc}.querySelector('[data-part="builder-action-link"]'))`), 'drop button on real About canvas');
	await js(field('inspector-destination', '/projects'));
	await js(field('inspector-variant', 'outline'));
	await until(() => js(`${frameDoc}.querySelector('[data-part="builder-action-link"]')?.getAttribute('href')==='/projects'`), 'configured link destination renders');
	await js(`(()=>{const old=URL.createObjectURL;URL.createObjectURL=(blob)=>{window.testDesignExport=blob.text();return old.call(URL,blob)};})()`);
	await js(`document.querySelector('[aria-label="Export page JSON"]').click()`);
	const snapshot = JSON.parse(await js('window.testDesignExport'));
	assert.equal(snapshot.page, 'about');
	assert.equal(snapshot.sections.find(section => section.type === 'action').variant, 'outline');
	const originalAction = snapshot.sections.find(section => section.type === 'action').id;
	await js(`${frameDoc}.querySelector('[data-part="builder-action-link"]').click()`);
	await until(() => js(`[...document.querySelectorAll('.visual-inspector label')].some(x=>x.textContent.trim()==='padding block')`), 'original button style inspector');
	await js(`(()=>{const el=[...document.querySelectorAll('.visual-inspector label')].find(x=>x.textContent.trim()==='padding block').querySelector('input');el.value='33';el.dispatchEvent(new Event('change',{bubbles:true}));})()`);
	const buttonStyles = () => js(`[...${frameDoc}.querySelectorAll('[data-part="builder-action-link"]')].map(el=>document.querySelector('iframe').contentWindow.getComputedStyle(el).paddingTop)`);
	await until(async () => (await buttonStyles()).join('|') === '33px', 'original button scoped padding');
	await js(`document.querySelector('[aria-label="Export page JSON"]').click()`);
	const styledSnapshot = JSON.parse(await js('window.testDesignExport'));
	assert.ok(styledSnapshot.instanceParts['builder-action-link@' + originalAction], 'page export includes button instance styling');
	await js(`(()=>{const el=[...document.querySelectorAll('.visual-inspector label')].find(x=>x.textContent.trim()==='padding block').querySelector('input');el.value='24';el.dispatchEvent(new Event('change',{bubbles:true}));})()`);
	await until(async () => (await buttonStyles()).join('|') === '24px', 'saved snapshot differs from current button style');
	await js(`document.querySelector('[aria-label="Undo"]').click()`);
	await until(async () => (await buttonStyles()).join('|') === '33px', 'restore original button style before duplication');
	const selectAction = () => js(`[...document.querySelectorAll('.layer-name')].find(el=>el.textContent.trim()==='Get in touch').click()`);
	await selectAction();
	await js(button('Duplicate') + '.click()');
	await until(async () => (await buttonStyles()).join('|') === '33px|33px', 'duplicate inherits instance padding');
	assert.equal(await js(`new Set([...${frameDoc}.querySelectorAll('[data-part="builder-action-container"]')].map(el=>el.dataset.record)).size`), 2);
	await js(`document.querySelector('[aria-label="Undo"]').click()`);
	await until(async () => (await buttonStyles()).join('|') === '33px', 'undo removes duplicate and preserves original');
	assert.equal(await js(`${frameDoc}.querySelector('[data-part="builder-action-container"]').dataset.record`), originalAction);
	await selectAction();
	await js(button('Remove section') + '.click()');
	await until(() => js(`!${frameDoc}.querySelector('[data-part="builder-action-link"]')`), 'remove inserted component');
	const upload = (json) => js(`(() => { const input = document.querySelector('.visual-actions input[type=file]'); const dt = new DataTransfer(); dt.items.add(new File([${JSON.stringify(JSON.stringify(json))}], 'portfolio-page.json', {type:'application/json'})); input.files = dt.files; input.dispatchEvent(new Event('change',{bubbles:true})); })()`);
	await upload({ ...snapshot, page: 'skills' });
	await until(() => js("document.querySelector('.visual-message[role=alert]')?.textContent.includes('page selected')"), 'reject another page’s JSON');
	assert.equal(await js(`Boolean(${frameDoc}.querySelector('[data-part="builder-action-link"]'))`), false);
	await upload({ ...styledSnapshot, instanceParts: { ['builder-action-link@' + originalAction]: { base: { 'padding-block': 34 } } } });
	await until(async () => (await buttonStyles()).join('|') === '34px', 'page import restores a changed instance style in the real canvas');
	await until(() => js(`${frameDoc}.querySelector('[data-part="builder-action-link"]')?.getAttribute('href')==='/projects'`), 'import restores the same button and link');
	await js(`document.querySelector('[aria-label="Undo"]').click()`);
	await until(() => js(`!${frameDoc}.querySelector('[data-part="builder-action-link"]')`), 'undo reverses page import');
	await js(`document.querySelector('[aria-label="Redo"]').click()`);
	await until(() => js(`Boolean(${frameDoc}.querySelector('[data-part="builder-action-link"]'))`), 'redo reapplies page import');
	await js(`[...document.querySelectorAll('.layer-name')].find(el=>el.textContent.trim()==='Education').click()`);
	await js(button('Hide section') + '.click()');
	await until(() => js(`${frameDoc}.querySelector('[data-portfolio-block="education"]')?.textContent.includes('Hidden section')`), 'hide a built-in section without deleting its record');
	await js(button('Restore section') + '.click()');
	await until(() => js(`!${frameDoc}.querySelector('[data-portfolio-block="education"]')?.textContent.includes('Hidden section')`), 'restore built-in section');
	await js(`document.querySelector('[aria-label="Add component"]').click()`);
	await js(`[...document.querySelectorAll('.visual-library button')].find(el=>el.querySelector('strong')?.textContent==='Layout group').click()`);
	await until(() => js(`Boolean(${frameDoc}.querySelector('[data-part="builder-group-empty"]'))`), 'layout group shows an empty drop target');
	await js(field('inspector-group-layout', 'columns'));
	await js(`[...document.querySelectorAll('.layer-name')].find(el=>el.textContent.trim()==='Get in touch').click()`);
	const groupId = await js("document.querySelector('#inspector-parent option:nth-child(2)').value");
	await js(field('inspector-parent', groupId));
	await until(() => js(`Boolean(${frameDoc}.querySelector('[data-part="builder-group"] [data-part="builder-action-link"]'))`), 'keyboard parent selector nests the existing button');
	await js(`document.querySelector('[aria-label="Add component"]').click()`);
	await js(`(()=>{const icon=[...document.querySelectorAll('.visual-library button')].find(el=>el.querySelector('strong')?.textContent==='Button');const dt=new DataTransfer();icon.dispatchEvent(new DragEvent('dragstart',{bubbles:true,dataTransfer:dt}));const target=${frameDoc}.querySelector('[data-part="builder-group-title"]');target.dispatchEvent(new DragEvent('dragover',{bubbles:true,dataTransfer:dt}));target.dispatchEvent(new DragEvent('drop',{bubbles:true,dataTransfer:dt}));})()`);
	await until(() => js(`${frameDoc}.querySelectorAll('[data-part="builder-group"] [data-part="builder-action-link"]').length===2`), 'toolbox drop inserts into the group');
	const groupButtons = () => js(`[...${frameDoc}.querySelectorAll('[data-part="builder-group"] [data-part="builder-action-link"]')].map(link=>link.getAttribute('href'))`);
	assert.deepEqual(await groupButtons(), ['/projects', '/contact']);
	const currentLayerArrow = (direction) => `document.querySelector('.layer-name[aria-current="true"]').closest('li').querySelector('[aria-label$=" ${direction}"]').click()`;
	await js(currentLayerArrow('up'));
	await until(async () => (await groupButtons())[0] === '/contact', 'move new button up within its group');
	await js(currentLayerArrow('down'));
	await until(async () => (await groupButtons())[1] === '/contact', 'move new button back down');
	await js(field('inspector-parent', ''));
	await until(async () => (await groupButtons()).join('|') === '/projects', 'parent picker moves selected button back to page');
	await js(currentLayerArrow('up'));
	await js(field('inspector-parent', groupId));
	await until(async () => (await groupButtons()).join('|') === '/projects|/contact', 'parent picker appends even when the button started before the group');
	await js('document.querySelector(\'[aria-label="Desktop viewport"]\').click()');
	await until(() => js("document.querySelector('iframe').contentWindow.innerWidth===1440"), 'switch to desktop group preview');
	const columnCount = () => js(`document.querySelector('iframe').contentWindow.getComputedStyle(${frameDoc}.querySelector('[data-part="builder-group-grid"]')).gridTemplateColumns.split(' ').length`);
	await until(async () => (await columnCount()) === 2, 'group displays two desktop columns');
	await js("document.querySelector('[aria-label=\"Phone viewport\"]').click()");
	await until(async () => (await columnCount()) === 1, 'columns stack on phone');
	await js(`[...document.querySelectorAll('.layer-name')].find(el=>el.textContent.trim()==='Layout group').click()`);
	const groupHeading = '[data-part="builder-group-title"]';
	await js(`${frameDoc}.querySelector('${groupHeading}').click()`);
	await until(() => js(`[...document.querySelectorAll('.visual-inspector label')].some(x=>x.textContent.trim()==='font size')`), 'group heading font inspector');
	const groupFontSize = (size) => js(`(()=>{const el=[...document.querySelectorAll('.visual-inspector label')].find(x=>x.textContent.trim()==='font size').querySelector('input');el.value=${JSON.stringify(size)};el.dispatchEvent(new Event('change',{bubbles:true}));})()`);
	const groupFonts = () => js(`[...${frameDoc}.querySelectorAll('${groupHeading}')].map(el=>${frameDoc}.defaultView.getComputedStyle(el).fontSize)`);
	await groupFontSize('39');
	await until(async () => (await groupFonts()).join('|') === '39px', 'original group heading uses its own font size');
	const linkSelector = '[data-part="builder-action-link"]';
	await js(`${frameDoc}.querySelector('[data-part="builder-group"] ${linkSelector}').click()`);
	await until(() => js(`[...document.querySelectorAll('.visual-inspector label')].some(x=>x.textContent.trim()==='padding block')`), 'group child padding inspector');
	await js(`(()=>{const el=[...document.querySelectorAll('.visual-inspector label')].find(x=>x.textContent.trim()==='padding block').querySelector('input');el.value='37';el.dispatchEvent(new Event('change',{bubbles:true}));})()`);
	const groupDetails = () => js(`[...${frameDoc}.querySelectorAll('[data-part="builder-group"]')].map(g=>({id:g.closest('[data-portfolio-block]').dataset.portfolioBlock,children:[...g.querySelectorAll('${linkSelector}')].map(el=>({id:el.closest('[data-portfolio-block]').dataset.portfolioBlock,href:el.getAttribute('href'),padding:${frameDoc}.defaultView.getComputedStyle(el).paddingTop}))}))`);
	await until(async () => (await groupDetails())[0]?.children[0]?.padding === '37px', 'style original group child');
	const [originalGroup] = await groupDetails();
	await js(`[...document.querySelectorAll('.layer-name')].find(el=>el.textContent.trim()==='Layout group').click()`);
	await js(button('Duplicate group') + '.click()');
	await until(async () => (await groupDetails()).length === 2, 'duplicate renders a second group');
	const [unchanged, copied] = await groupDetails();
	assert.deepEqual(unchanged, originalGroup);
	assert.deepEqual(copied.children.map(({ href, padding }) => [href, padding]), originalGroup.children.map(({ href, padding }) => [href, padding]));
	assert.equal(new Set([unchanged.id, copied.id, ...unchanged.children.map(x => x.id), ...copied.children.map(x => x.id)]).size, 6);
	await js(`document.querySelector('[aria-label="Undo"]').click()`);
	await until(async () => (await groupDetails()).length === 1, 'one undo removes the copied group and children');
	assert.deepEqual(await groupDetails(), [originalGroup]);
	await js(`document.querySelector('[aria-label="Redo"]').click()`);
	await until(async () => (await groupDetails()).length === 2, 'one redo restores the same copied group');
	assert.deepEqual(await groupDetails(), [originalGroup, copied]);
	await until(async () => (await groupFonts()).join('|') === '39px|39px', 'copied group inherits the original heading style');
	await js(`${frameDoc}.querySelectorAll('${groupHeading}')[1].click()`);
	await until(() => js(`[...document.querySelectorAll('.visual-inspector label')].some(x=>x.textContent.trim()==='font size')`), 'copied group heading inspector');
	await groupFontSize('44');
	await until(async () => (await groupFonts()).join('|') === '39px|44px', 'original group is unaffected by changes to its copy');
	await js(`document.querySelector('[aria-label="Undo"]').click()`);
	await until(async () => (await groupFonts()).join('|') === '39px|39px', 'undo affects only the changed group style');
	await js(`document.querySelector('[aria-label="Undo"]').click()`);
	await until(async () => (await groupDetails()).length === 1, 'return to the original before testing ungroup');
	await js(`[...document.querySelectorAll('.layer-name')].find(el=>el.textContent.trim()==='Layout group').click()`);
	await js(button('Ungroup components') + '.click()');
	await until(() => js(`!${frameDoc}.querySelector('[data-part="builder-group"]') && ${frameDoc}.querySelectorAll('[data-part="builder-action-link"]').length===2`), 'ungroup retains both components');
	console.log('Verified responsive containers, nested drops, keyboard grouping, and non-destructive ungroup.');
	const textHeadings = '[data-portfolio-block-type="text"] [data-part="reusablesection-h2"]';
	const textFontSizes = () => js(`[...${frameDoc}.querySelectorAll('${textHeadings}')].map(el=>${frameDoc}.defaultView.getComputedStyle(el).fontSize)`);
	await js(`${frameDoc}.querySelector('${textHeadings}').click()`);
	await until(() => js(`[...document.querySelectorAll('.visual-inspector label')].some(x=>x.textContent.trim()==='font size')`), 'text heading inspector');
	await groupFontSize('35');
	await until(async () => (await textFontSizes()).join('|') === '35px', 'selected text block styled');
	await js(button('Duplicate') + '.click()');
	await until(async () => (await textFontSizes()).join('|') === '35px|35px', 'text block copy retains the heading style');
	await js(`${frameDoc}.querySelectorAll('${textHeadings}')[1].click()`);
	await until(() => js(`[...document.querySelectorAll('.visual-inspector label')].some(x=>x.textContent.trim()==='font size')`), 'copied text block inspector');
	await groupFontSize('47');
	await until(async () => (await textFontSizes()).join('|') === '35px|47px', 'only copied text changes');
	await js(`document.querySelector('[aria-label="Export page JSON"]').click()`);
	assert.equal(Object.keys(JSON.parse(await js('window.testDesignExport')).instanceParts).filter(k => k.startsWith('reusablesection-h2@')).length, 2);
	await js(field('canvas-page', 'workspace'));
	await until(() => js(`Boolean(${frameDoc}?.querySelector('[data-part="workspace-heading"]'))`), 'authenticated real editor canvas');
	await js(`${frameDoc}.querySelector('[data-part="workspace-heading"]').click()`);
	await until(() => js(`[...document.querySelectorAll('.visual-inspector label')].some(x=>x.textContent.trim()==='font size')`), 'editor component inspector');
	await js(`(()=>{const el=[...document.querySelectorAll('.visual-inspector label')].find(x=>x.textContent.trim()==='font size').querySelector('input');el.value='56';el.dispatchEvent(new Event('change',{bubbles:true}));})()`);
	await until(() => js(`document.querySelector('iframe').contentWindow.getComputedStyle(${frameDoc}.querySelector('[data-part="workspace-heading"]')).fontSize==='56px'`), 'editor heading live style');
	for (const [view, marker] of [['content', 'workspace-work-editor'], ['projects', 'workspace-project-search'], ['blog', 'workspace-blog-toolbar'], ['contact', 'workspace-contact-form']]) {
		await js(field('canvas-workspace-view', view));
		await until(() => js(`Boolean(${frameDoc}?.querySelector('[data-part="${marker}"]'))`), 'private dashboard view: ' + view);
		assert.notEqual(await js(`document.querySelector('iframe').contentWindow.getComputedStyle(${frameDoc}.querySelector('[data-part="workspace-heading"]')).fontSize`), '56px', 'Profile override stays on its own view');
	}
	const dashboardAction = (id) => `button[data-part="workspace-dashboard-action"][data-record="${id}"]`;
	const setActionPadding = async (id, padding) => {
		const selector = dashboardAction(id);
		await until(() => js(`Boolean(${frameDoc}.querySelector(${JSON.stringify(selector)}))`), 'dashboard button available: ' + id);
		await js(`${frameDoc}.querySelector(${JSON.stringify(selector)}).click()`);
		await until(() => js(`[...document.querySelectorAll('.visual-inspector label')].some(x=>x.textContent.trim()==='padding block')`), 'dashboard button inspector: ' + id);
		await js(`(()=>{const el=[...document.querySelectorAll('.visual-inspector label')].find(x=>x.textContent.trim()==='padding block').querySelector('input');el.value=${JSON.stringify(padding)};el.dispatchEvent(new Event('change',{bubbles:true}));})()`);
		await until(() => js(`document.querySelector('iframe').contentWindow.getComputedStyle(${frameDoc}.querySelector(${JSON.stringify(selector)})).paddingTop===${JSON.stringify(padding+'px')}`), 'dashboard button style updates without running the action: ' + id);
	};
	await setActionPadding('contact-save', '26');
	await js(field('canvas-workspace-view', 'blog'));
	await setActionPadding('blog-add', '19');
	assert.match(await js(`${frameDoc}.location.search`), /workspaceView=blog/);
	await js(field('canvas-workspace-view', 'content-timeline'));
	await setActionPadding('content-new-experience', '28');
	assert.match(await js(`${frameDoc}.querySelector('[data-part="workspace-work-editor"]').textContent`), /Timeline entries/);
	assert.doesNotMatch(await js(`${frameDoc}.querySelector('[data-part="workspace-work-editor"]').textContent`), /New draft/);
	await js(field('canvas-workspace-view', 'content'));
	await until(() => js(`Boolean(${frameDoc}.querySelector(${JSON.stringify(dashboardAction('content-new-case-study'))}))`), 'work case studies opens separately from experience timeline');
	assert.notEqual(await js(`document.querySelector('iframe').contentWindow.getComputedStyle(${frameDoc}.querySelector(${JSON.stringify(dashboardAction('content-new-case-study'))})).paddingTop`), '28px');
	await js(field('canvas-workspace-view', 'contact'));
	await until(() => js(`document.querySelector('iframe').contentWindow.getComputedStyle(${frameDoc}.querySelector(${JSON.stringify(dashboardAction('contact-save'))})).paddingTop==='26px'`), 'contact style persists independently from Add Post');
	await js(`${frameDoc}.querySelector('[data-part="workspace-contact-field"][data-record="email"]').click()`);
	await until(() => js(`[...document.querySelectorAll('.visual-inspector label')].some(x=>x.textContent.trim()==='padding block')`), 'contact field inspector opens');
	await js(`(()=>{const el=[...document.querySelectorAll('.visual-inspector label')].find(x=>x.textContent.trim()==='padding block').querySelector('input');el.value='25';el.dispatchEvent(new Event('change',{bubbles:true}));})()`);
	await until(() => js(`document.querySelector('iframe').contentWindow.getComputedStyle(${frameDoc}.querySelector('[data-part="workspace-contact-field"][data-record="email"]')).paddingTop==='25px'`), 'contact email style reaches the real field');
	assert.notEqual(await js(`document.querySelector('iframe').contentWindow.getComputedStyle(${frameDoc}.querySelector('[data-part="workspace-contact-field"][data-record="phone"]')).paddingTop`), '25px');
	assert.equal(await js(`(()=>{const f=document.querySelector('iframe');const event=new f.contentWindow.Event('submit',{bubbles:true,cancelable:true});return !f.contentDocument.querySelector('[data-part="workspace-contact-form"]').dispatchEvent(event);})()`), true);
	assert.equal(await js("new URL(document.querySelector('iframe').contentDocument.querySelector('link[rel=\"alternate icon\"]').href).pathname"), fallbackPath, 'nested editor preview uses the root fallback icon');
	const previewUrl = await js("document.querySelector('iframe').src");
	assert.equal((await fetch(previewUrl)).status, 401, 'private designer views require an editor session');
	assert.equal(await js(`fetch(${JSON.stringify(previewUrl.replace('workspaceView=contact', 'workspaceView=invalid'))}).then(r=>r.status)`), 404);
	// Standalone form previews never read or mutate the editor's in-progress local drafts.
	await js(`localStorage.setItem('projectData', JSON.stringify({ type: 'edit', project: { title: 'Unfinished project draft' } })); localStorage.setItem('blogPostData', JSON.stringify({ id: 'local-draft', title: 'Unfinished blog draft' })); true`);
	for (const [kind, view, heading, storageKey] of [
		['project', 'project-form', 'New Project', 'projectData'],
		['blog', 'blog-form', 'New Blog Post', 'blogPostData']
	]) {
		await js(field('canvas-workspace-view', view));
		const selector = `[data-part="workspace-form-title"][data-record="${kind}"]`;
		await until(() => js(`${frameDoc}?.querySelector('${selector}')?.textContent.trim()===${JSON.stringify(heading)}`), 'standalone editor form: ' + kind);
		if (kind === 'project') {
			await js(`${frameDoc}.querySelector('${selector}').click()`);
			await until(() => js(`[...document.querySelectorAll('.visual-inspector label')].some(x=>x.textContent.trim()==='font size')`), 'project form heading inspector opens');
			await js(`(()=>{const input=[...document.querySelectorAll('.visual-inspector label')].find(x=>x.textContent.trim()==='font size').querySelector('input');input.value='44';input.dispatchEvent(new Event('change',{bubbles:true}));})()`);
			await until(() => js(`document.querySelector('iframe').contentWindow.getComputedStyle(${frameDoc}.querySelector('${selector}')).fontSize==='44px'`), 'project form heading style reaches preview');
		} else {
			assert.notEqual(await js(`document.querySelector('iframe').contentWindow.getComputedStyle(${frameDoc}.querySelector('${selector}')).fontSize`), '44px');
		}
		assert.equal(await js(`${frameDoc}.querySelectorAll('[data-part="workspace-form-action"]').length`), 3);
		const actionSelector = `button[data-part="workspace-form-action"][data-record="${kind}-save"]`;
		await js(`${frameDoc}.querySelector('${actionSelector}').click()`);
		await until(() => js(`[...document.querySelectorAll('.visual-inspector label')].some(x=>x.textContent.trim()==='font size')`), 'private Save button opens inspector: ' + kind);
		await js(`(()=>{const input=[...document.querySelectorAll('.visual-inspector label')].find(x=>x.textContent.trim()==='font size').querySelector('input');input.value='21';input.dispatchEvent(new Event('change',{bubbles:true}));})()`);
		await until(() => js(`document.querySelector('iframe').contentWindow.getComputedStyle(${frameDoc}.querySelector('${actionSelector}')).fontSize==='21px'`), 'private Save action design reaches preview: ' + kind);
		assert.notEqual(await js(`document.querySelector('iframe').contentWindow.getComputedStyle(${frameDoc}.querySelector('button[data-record="${kind}-cancel"]')).fontSize`), '21px');
		const fieldKey = kind === 'project' ? 'project-description' : 'blog-excerpt';
		const fieldSelector = `[data-part="workspace-form-field"][data-record="${fieldKey}"]`;
		const fieldPadding = kind === 'project' ? '23' : '27';
		await js(`${frameDoc}.querySelector('${fieldSelector}').click()`);
		await until(() => js(`[...document.querySelectorAll('.visual-inspector label')].some(x=>x.textContent.trim()==='padding block')`), 'form field inspector opens: ' + fieldKey);
		await js(`(()=>{const input=[...document.querySelectorAll('.visual-inspector label')].find(x=>x.textContent.trim()==='padding block').querySelector('input');input.value='${fieldPadding}';input.dispatchEvent(new Event('change',{bubbles:true}));})()`);
		await until(() => js(`document.querySelector('iframe').contentWindow.getComputedStyle(${frameDoc}.querySelector('${fieldSelector}')).paddingTop==='${fieldPadding}px'`), 'independent field design reaches preview: ' + fieldKey);
		assert.notEqual(await js(`document.querySelector('iframe').contentWindow.getComputedStyle(${frameDoc}.querySelector('label[for="title"]')).paddingTop`), fieldPadding + 'px');
		assert.equal(await js(`${frameDoc}.querySelector('#title').value`), '');
		assert.equal(await js(`(()=>{const f=document.querySelector('iframe');const event=new f.contentWindow.Event('submit',{bubbles:true,cancelable:true});return !f.contentDocument.querySelector('[data-part="workspace-form-panel"]').dispatchEvent(event);})()`), true);
		assert.equal(await js(`Boolean(localStorage.getItem('${storageKey}'))`), true);
		assert.equal((await fetch(await js("document.querySelector('iframe').src"))).status, 401);
	}
	await js(`localStorage.removeItem('projectData'); localStorage.removeItem('blogPostData'); true`);
	console.log('Verified standalone editor canvases do not load or submit in-progress drafts.');
	await js(button('Save draft') + '.click()');
	await until(() => js("document.querySelector('.visual-message[role=status]')?.textContent.includes('Draft saved')"), 'workspace styles saved privately');
	assert.equal(designRow.draft.parts['workspace-heading@home'].base['font-size'], 56);
	assert.equal(designRow.draft.parts['workspace-contact-field@email'].base['padding-block'], 25);
	assert.equal(designRow.draft.parts['workspace-form-field@project-description'].base['padding-block'], 23);
	assert.equal(designRow.draft.parts['workspace-form-field@blog-excerpt'].base['padding-block'], 27);
	assert.equal(Object.keys((await (await fetch(base + '/api/portfolio')).json()).design.parts ?? {}).some((key) => key.startsWith('workspace-')), false);
	await send('Page.navigate', { url: base + '/editor' });
	await until(() => js(`(()=>{const el=document.querySelector('[data-part="workspace-heading"]');return !!el && getComputedStyle(el).fontSize==='56px'})()`), 'private workspace style persists on real editor reload');
	console.log('Verified toolbox drop, action settings, page JSON, deletion and recovery, and private editor styling.');
	assert.deepEqual(exceptions, []);
	if (process.argv.includes('--with-window-events')) {
		const result = await new Promise((resolve, reject) => {
			const run = spawn(process.execPath, ['tests/portfolio-window.browser.mjs', base], { stdio: 'inherit' });
			run.once('error', reject);
			run.once('exit', resolve);
		});
		assert.equal(result, 0, 'window-event browser suite must pass on the same local build');
	}
	console.log(
		'Canvas correctly authenticated and isolated from public output; real DOM, mobile width, theme, selection, navigation blocking, and drag drop verified.'
	);
} finally {
	ws?.close();
	child.kill();
	web.closeAllConnections();
	web.close();
}
