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

import { loadPortfolioResume } from '../src/lib/server/portfolio-resume.js';

test('portfolio links to the configured public Supabase PDF only', async () => {
	const base = 'https://portfolio-example.supabase.co/storage/v1/object/public/files/';
	const client = (resume, error = null) => ({
		from(table) {
			assert.equal(table, 'info');
			return {
				select(column) {
					assert.equal(column, 'resume');
					return {
						eq(key, id) {
							assert.equal(key, 'id');
							assert.equal(id, 1);
							return { maybeSingle: async () => ({ data: { resume }, error }) };
						}
					};
				}
			};
		},
		storage: {
			from: () => ({ getPublicUrl: () => ({ data: { publicUrl: base + 'resume.pdf' } }) })
		}
	});
	assert.equal(await loadPortfolioResume(client(base + 'updated.pdf')), base + 'updated.pdf');
	assert.equal(await loadPortfolioResume(null), null);
	assert.equal(
		await loadPortfolioResume(client(base + 'resume.pdf', new Error('Unavailable'))),
		null
	);
	for (const value of [
		'',
		'/lethabo-maepa-cv.pdf',
		base.replace('/public/', '/sign/') + 'resume.pdf',
		'https://example.org/resume.pdf'
	])
		assert.equal(await loadPortfolioResume(client(value)), null);
});

import { replacePortfolioResume } from '../src/lib/server/portfolio-resume.js';

test('CV publishing stores a new PDF without replacing the previous storage object', async () => {
	const changes = [];
	const bytes = new File(['%PDF-1.7\n'], 'cv.pdf', { type: 'application/pdf' });
	const mock = {
		storage: {
			from: (name) => {
				assert.equal(name, 'files');
				return {
					upload: async (path, file, options) => {
						assert.match(path, /^resumes\/[a-f0-9-]+\.pdf$/);
						assert.equal(file, bytes);
						assert.equal(options.upsert, false);
						changes.push(path);
						return { error: null };
					},
					getPublicUrl: (path) => ({ data: { publicUrl: 'https://storage.example/' + path } })
				};
			}
		},
		from: (table) => {
			assert.equal(table, 'info');
			return {
				update: (fields) => {
					assert.deepEqual(Object.keys(fields), ['resume']);
					changes.push(fields.resume);
					return {
						eq: (key, id) => {
							assert.deepEqual([key, id], ['id', 1]);
							return { select: () => ({ single: async () => ({ error: null }) }) };
						}
					};
				}
			};
		}
	};
	assert.equal(
		(await replacePortfolioResume(mock, new File(['not a pdf'], 'bad.pdf'))).status,
		400
	);
	assert.deepEqual(changes, []);
	const result = await replacePortfolioResume(mock, bytes);
	assert.equal(result.status, 200);
	assert.equal(result.resume, 'https://storage.example/' + changes[0]);
	assert.equal(changes[1], result.resume);
});
