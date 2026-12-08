import assert from 'node:assert/strict';
const origin = new URL(process.argv[2] || 'https://lethabomaepa.netlify.app').origin;
const checked = [];
async function request(path, options = {}) {
	const url = new URL(path, origin);
	const response = await fetch(url, { signal: AbortSignal.timeout(20000), ...options });
	checked.push({ url: url.href, status: response.status });
	return response;
}
const api = await request('/api/portfolio');
assert.equal(api.status, 200);
const data = await api.json();
assert.equal(data.success, true);
assert.ok(data.caseStudies.length >= 7);
assert.ok(data.careerHighlights.length > 0, 'published career history');
assert.ok(data.workCaseStudies.length > 0, 'published professional work');
const paths = [
	'/',
	'/projects',
	'/skills',
	'/experience',
	'/about',
	'/services',
	'/contact',
	'/blog',
	...data.caseStudies.map((p) => '/projects/' + p.slug),
	...data.workCaseStudies.map((p) => '/work/' + p.slug)
];
const html = new Map();
for (const path of paths) {
	const response = await request(path);
	assert.equal(response.status, 200, path);
	const body = await response.text();
	html.set(path, body);
	assert.equal((body.match(/<h1\b/g) || []).length, 1, path + ' primary heading');
	assert.equal((body.match(/<title>/g) || []).length, 1, path + ' title');
	assert.match(body, /<meta name="description"/, path + ' description');
	assert.ok(!body.includes('PORTFOLIO_CONTEXT.md'), path + ' private reference');
}
for (const project of data.caseStudies) {
	assert.ok(!Object.hasOwn(project, 'draft'));
	assert.ok(
		html.get('/projects').includes('/projects/' + project.slug),
		project.slug + ' is listed'
	);
	const assets = [
		project.image,
		...(project.videos ?? []).flatMap((v) => [v.src, v.poster])
	].filter(Boolean);
	for (const asset of assets) {
		const response = await request(asset, { headers: { Range: 'bytes=0-255' } });
		assert.ok([200, 206].includes(response.status), asset);
		assert.match(
			response.headers.get('content-type') || '',
			/image\/|video\//,
			asset + ' media type'
		);
		await response.body?.cancel();
	}
}
assert.match(html.get('/projects'), /headingfigure-svg/);
assert.match(html.get('/experience'), /storydrawing-svg/);
assert.ok(!html.get('/experience').includes('livejourney-canvas'));
assert.ok(!html.get('/experience').includes('experience-artwork-switch'));
for (const path of [
	'/api/editor/design',
	'/api/editor/profile',
	'/api/editor/content',
	'/api/editor/projects'
]) {
	const response = await request(path);
	assert.equal(response.status, 401, path + ' requires authentication');
	await response.body?.cancel();
}
for (const asset of [
	'/favicon.png',
	'/logo/mark.svg',
	'/android/android-launchericon-512-512.png'
]) {
	const response = await request(asset);
	assert.equal(response.status, 200, asset);
	await response.body?.cancel();
}
if (data.info.resume) {
	const response = await request(data.info.resume, { headers: { Range: 'bytes=0-255' } });
	assert.ok([200, 206].includes(response.status));
	assert.match(response.headers.get('content-type') || '', /pdf/);
	await response.body?.cancel();
}
console.log(
	JSON.stringify(
		{
			origin,
			projects: data.caseStudies.length,
			careerEntries: data.careerHighlights.length,
			workEntries: data.workCaseStudies.length,
			requests: checked.length,
			checks: checked
		},
		null,
		2
	)
);
