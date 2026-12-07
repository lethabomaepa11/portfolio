import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { projectImage } from '../src/lib/server/project-image.js';
import { publicProjects } from '../src/lib/server/recent-projects.js';
import { hasEditorSession, createEditorSession } from '../src/lib/server/editor-auth.js';

test('image uploads get a new filename based on the verified type', async () => {
	const bytes = await readFile(new URL('../static/favicon.png', import.meta.url));
	const result = await projectImage(new File([bytes], 'user.svg', { type: 'image/png' }));
	assert.match(result.path, /^projects\/[a-f0-9-]+\.png$/);
	assert.equal(result.contentType, 'image/png');
});
test('reject spoofed types, active content and oversized files', async () => {
	for (const [bytes, type] of [
		['<svg onload="alert(1)"/>', 'image/png'],
		['<svg onload="alert(1)"/>', 'image/svg+xml'],
		[new Uint8Array(5242881), 'image/jpeg'],
		['RIFF0000OTHER0000', 'image/webp']
	]) {
		await assert.rejects(projectImage(new File([bytes], 'x.png', { type })), { status: 400 });
	}
});
test('only reviewed project fields are public', () => {
	assert.deepEqual(publicProjects([]), []);
	const rows = publicProjects([
		{ title: 'CompetitionOS', slug: 'competitionos', problem: 'Original', image: 'existing' }
	]);
	assert.equal(rows.length, 1);
	assert.equal(rows[0].problem, undefined);
	assert.equal(rows[0].image, null);
	assert.deepEqual(
		publicProjects([
			{ slug: 'mosaic', confidential: true },
			{ slug: 'unknown' },
			{ slug: 'compoundhabits', featured: false }
		]),
		[]
	);
	assert.ok(rows[0].solution);
});
test('editor session requires a verified credential and rejects malformed cookies', async () => {
	let token;
	const cookies = {
		get: () => token,
		set: (_, value, opts) => {
			assert.ok(opts.httpOnly && opts.secure);
			token = value;
		}
	};
	const supabase = {
		rpc: async (name, args) => ({
			data: name === 'verify_editor_key' ? args.p_candidate === 'test-only' : false
		})
	};
	assert.equal(await hasEditorSession({ cookies, supabase }), false);
	assert.equal(await createEditorSession({ supabase, cookies, key: 'wrong' }), false);
	assert.equal(await createEditorSession({ supabase, cookies, key: 'test-only' }), true);
	assert.notEqual(token, 'test-only');
	assert.equal(await hasEditorSession({ cookies, supabase }), false);
});
import { legacyRecord, readProject } from '../src/lib/server/project-fields.js';
test('legacy data retains privacy and editor notes without publishing raw content', () => {
	const row = readProject(
		legacyRecord({ slug: 'mosaic', case_study: 'internal notes', confidential: true })
	);
	assert.equal(row.case_study, 'internal notes');
	assert.deepEqual(publicProjects([row]), []);
	const projects = publicProjects([
		{
			slug: 'mosaic',
			case_study: 'internal notes',
			description: 'unreviewed',
			githubUrl: 'unapproved'
		}
	]);
	assert.equal(projects.length, 1);
	assert.doesNotMatch(JSON.stringify(projects), /internal notes|unreviewed|unapproved/);
});

import { careerHighlights, profile } from '../src/lib/server/portfolio-content.js';
import { projectCatalog } from '../src/lib/server/recent-projects.js';

test('public portfolio uses the official role and links to submitted contributions', () => {
	assert.equal(profile.headline, 'Graduate Software Engineer at Boxfusion');
	assert.equal(careerHighlights.find((item) => item.id === 'graduate').title, profile.role);
	const contributions = careerHighlights.find((item) => item.id === 'shesha-contributions');
	assert.match(contributions.description, /submitted two pull requests/);
	assert.deepEqual(
		contributions.links.map(({ url }) => url.split('/').pop()),
		['5699', '5730']
	);
	const compoundHabits = projectCatalog.find(({ slug }) => slug === 'compoundhabits');
	assert.match(compoundHabits.solution, /review before saving/);
});
