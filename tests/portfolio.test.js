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
	assert.notEqual(rows[0].problem, 'Original');
 assert.ok(rows[0].problem);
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

test('public portfolio explains the graduate role without exposing implementation details', () => {
	assert.equal(profile.headline, 'Graduate Software Engineer at Boxfusion');
	assert.equal(careerHighlights.find((item) => item.id === 'graduate').title, profile.role);
	assert.equal(careerHighlights[0].id, 'loopy');
	assert.equal(careerHighlights.at(-1).id, 'graduate');
	const hackathons = careerHighlights.find(({ id }) => id === 'hackathons');
	assert.match(hackathons.description, /Kasikhaya.*AgroConnectSA/);
	assert.match(hackathons.proof, /mentor in 2026/);
	assert.match(careerHighlights[0].links[0].url, /Loopy-Web-Projects/);
	assert.match(careerHighlights.find((item) => item.id === 'music-player').links[1].url, /youtube/);
	assert.match(careerHighlights.at(-1).description, /C#, ABP/);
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

import {
	normalizePortfolioEntry,
	publicPortfolioSnapshots,
	readPublicPortfolioEntries,
	writeEditorPortfolioEntry
} from '../src/lib/server/portfolio-entries.js';

test('published portfolio entries expose only normalized snapshots, never drafts', () => {
	const rows = [
		{
			id: 'apprentice',
			draft: { title: 'Private change' },
			published: { title: 'Public role', description: 'Approved' }
		},
		{ id: 'private', draft: { title: 'Private only' }, published: null },
		{ id: 'broken', published: { title: '' } }
	];
	const result = publicPortfolioSnapshots('experience', rows);
	assert.deepEqual(
		result.map(({ title }) => title),
		['Public role']
	);
	assert.equal(result[0].id, 'apprentice');
	assert.doesNotMatch(JSON.stringify(result), /Private/);
	assert.throws(
		() =>
			normalizePortfolioEntry('experience', {
				title: 'Public role',
				links: [{ label: 'Source', url: 'http://example.com' }]
			}),
		/HTTPS/
	);
});

test('missing content tables use reviewed copy, but an empty configured table stays empty', async () => {
	const backend = (answer) => ({
		from: () => ({
			select: (fields) => {
				assert.equal(fields, 'id,published');
				return { not: () => Promise.resolve(answer) };
			}
		})
	});
	assert.ok(
		(await readPublicPortfolioEntries(backend({ error: { code: 'PGRST205' } }), 'work')).some(
			({ slug }) => slug === 'boxfusion'
		)
	);
	assert.deepEqual(
		await readPublicPortfolioEntries(backend({ data: [], error: null }), 'work'),
		[]
	);
	assert.deepEqual(
		await readPublicPortfolioEntries(backend({ error: { code: 'PGRST500' } }), 'work'),
		[]
	);
});

test('content actions separate private saves from publication and use optimistic concurrency', async () => {
	let row = null;
	let counter = 0;
	const backend = {
		from: (table) => {
			assert.equal(table, 'portfolio_work_entries');
			const query = (op, value) => {
				const where = {};
				return {
					select() {
						return this;
					},
					eq(key, val) {
						where[key] = val;
						return this;
					},
					async maybeSingle() {
						if (op === 'insert') {
							if (row) return { error: { code: '23505' } };
							row = { published: null, ...value };
						} else if (!row || Object.entries(where).some(([k, v]) => row[k] !== v)) {
							return { data: null };
						} else if (op === 'update') {
							row = { ...row, ...value };
						}
						if (op !== 'read')
							row.updated_at = new Date(1700000000000 + ++counter * 1000).toISOString();
						return { data: JSON.parse(JSON.stringify(row)) };
					}
				};
			};
			return {
				select: () => query('read'),
				insert: (data) => query('insert', data),
				update: (data) => query('update', data)
			};
		}
	};
	const seed = {
		kind: 'work',
		id: 'case-study',
		draft: { title: 'First', summary: 'First draft' }
	};
	const first = await writeEditorPortfolioEntry(backend, { ...seed, action: 'create' });
	assert.equal(first.status, 201);
	assert.equal(row.published, null);
	const live = await writeEditorPortfolioEntry(backend, {
		...seed,
		action: 'publish',
		updatedAt: first.entry.updated_at
	});
	assert.equal(live.entry.published.title, 'First');
	const save = await writeEditorPortfolioEntry(backend, {
		...seed,
		draft: { title: 'Second', summary: 'Second draft' },
		action: 'save',
		updatedAt: live.entry.updated_at
	});
	assert.equal(save.entry.draft.title, 'Second');
	assert.equal(save.entry.published.title, 'First');
	assert.equal(
		(
			await writeEditorPortfolioEntry(backend, {
				...seed,
				action: 'publish',
				updatedAt: live.entry.updated_at
			})
		).status,
		409
	);
	const removed = await writeEditorPortfolioEntry(backend, {
		...seed,
		action: 'unpublish',
		updatedAt: save.entry.updated_at
	});
	assert.equal(removed.entry.published, null);
	assert.equal(removed.entry.draft.title, 'Second');
});

test('legacy seeded work details cannot leak through a stored public snapshot', () => {
	const entries = publicPortfolioSnapshots('experience', [
		{
			id: 'shesha-contributions',
			published: { title: 'Old contribution', description: 'Old form designer copy', sortOrder: 42 }
		}
	]);
	assert.deepEqual(entries, []);
});
