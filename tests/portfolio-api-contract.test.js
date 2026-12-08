import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createServer } from 'vite';
import { defaultDesign } from '../src/lib/portfolio-builder.js';
import { profile } from '../src/lib/server/portfolio-content.js';

let server;
let api;
before(async () => {
	server = await createServer({
		configFile: false,
		appType: 'custom',
		server: { middlewareMode: true, ws: false }
	});
	api = await server.ssrLoadModule('/src/lib/api/portfolio-client.ts');
});
after(() => server?.close());

const revision = '00000000-0000-4000-8000-000000000001';

const fixture = () => {
	const design = defaultDesign([{ title: 'Example', detail: 'A real topic' }]);
	design.hiringPrompt={enabled:true,targetRole:'junior'};
 design.pages.home.push(
		{
			id: 'binding-1',
			type: 'text',
			heading: 'Profile introduction',
			body: '',
			binding: 'profile-intro'
		},
		{
			id: 'list-1',
			type: 'project-list',
			heading: 'Projects',
			limit: 3
		}
	);
	return {
		success: true,
		info: { ...profile, resume: null },
		projects: [],
		caseStudies: [],
		careerHighlights: [],
		workCaseStudies: [],
		professionalCaseStudy: null,
		skillGroups: [],
		interests: design.topics,
		design,
		services: [],
		skills: [],
		projectsAvailable: false
	};
};

test('public Orval client uses injected fetch and validates the real portfolio shape', async () => {
	const expected = fixture();
	const result = await api.fetchPublicPortfolio(async (url, init) => {
		assert.equal(url, '/api/portfolio');
		assert.equal(init.method, 'GET');
		return Response.json({ ...expected, draft: { private: true } });
	});
	assert.equal(result.info.name, expected.info.name);
	assert.equal(result.info.resume, null);
	assert.equal(result.design.pages.home.at(-2).binding, 'profile-intro');
	assert.equal(result.design.pages.home.at(-1).limit, 3);
	assert.equal(Object.hasOwn(result, 'draft'), false);

	await assert.rejects(
		api.fetchPublicPortfolio(async () => Response.json({ success: true })),
		(error) => error instanceof api.PortfolioApiError && error.status === 502
	);
	await assert.rejects(
		api.fetchPublicPortfolio(async () => new Response('Not JSON')),
		(error) => error instanceof api.PortfolioApiError && error.status === 502
	);
});

test('editor Orval client loads an unconfigured preview, writes JSON, and preserves typed HTTP errors', async () => {
	const draft = fixture().design;
	const unconfigured = await api.fetchEditorDesign(async (url, init) => {
		assert.equal(url, '/api/editor/design');
		assert.equal(init.cache, 'no-store');
		return Response.json({ configured: false, preview: draft });
	});
	assert.deepEqual(unconfigured, { configured: false, preview: draft });

	const request = { action: 'save', revision, draft };
	const saved = await api.writeEditorDesign(request, async (url, init) => {
		assert.equal(url, '/api/editor/design');
		assert.equal(init.method, 'POST');
		assert.equal(new Headers(init.headers).get('content-type'), 'application/json');
		assert.deepEqual(JSON.parse(init.body), request);
		return Response.json({ entry: { draft, published: null, revision, hasSavedDraft: true } });
	});
	assert.deepEqual(saved.entry.draft, draft);
	assert.equal(saved.entry.published, null);

	await assert.rejects(
		api.writeEditorDesign({ action: 'save', revision }, async () => assert.fail('must not send')),
		(error) => error.status === 400
	);
	await assert.rejects(
		api.writeEditorDesign({ action: 'publish', revision }, async () =>
			Response.json({ error: 'The design changed elsewhere.' }, { status: 409 })
		),
		(error) => error.status === 409 && error.message === 'The design changed elsewhere.'
	);
});

test('the private editor blog adapter keeps published route metadata without rendering post bodies', async () => {
	const data = await api.fetchEditorBlogPosts(async (url, init) => {
		assert.equal(url, '/api/blog/list');
		assert.equal(init.cache, 'no-store');
		return Response.json({
			posts: [
				{
					id: 1,
					title: 'Example post',
					slug: 'example-post',
					published: true,
					body: '<p>Not needed for route selection</p>'
				}
			]
		});
	});
	assert.deepEqual(data.posts, [
		{ id: 1, title: 'Example post', slug: 'example-post', published: true }
	]);
});
