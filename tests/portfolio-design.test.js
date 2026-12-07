import test from 'node:test';
import assert from 'node:assert/strict';
import {
	defaultDesign,
	moveSection,
	newSection,
	normalizeDesign,
	pageKey,
	sectionsFor
} from '../src/lib/portfolio-builder.js';
import { publicDesign, saveDesign } from '../src/lib/server/portfolio-design.js';

test('registered sections reorder, reuse, and preserve the homepage navigation anchors', () => {
	const design = defaultDesign([{ title: 'Cloud', detail: 'My cloud notes' }]);
	const original = design.pages.home.map(({ id }) => id);
	design.pages.home = moveSection(design.pages.home, 4, 1);
	design.pages.about = [newSection('text', 'custom-1'), newSection('exploring', 'custom-2')];
	assert.equal(normalizeDesign(design).pages.home[1].type, 'exploring');
	assert.equal(normalizeDesign(design).pages.about[2].type, 'exploring');
	assert.equal(original[1], 'experience');
	assert.equal(pageKey('/projects/mosaic'), 'project-detail');
	assert.equal(pageKey('/editor'), undefined);
	assert.equal(pageKey('/__proto__/x'), undefined);
	design.pages.home = design.pages.home.filter((block) => block.type !== 'contact');
	assert.throws(() => normalizeDesign(design), /navigation/);
});

test('design rejects unsupported sections and unsafe colors', () => {
	const design = defaultDesign();
	design.pages.home.push({ id: 'not-script', type: 'script' });
	assert.throws(() => normalizeDesign(design), /registered/);
	design.pages.home.pop();
	design.palette.light = 'red; background: url(https://example.com)';
	assert.throws(() => normalizeDesign(design), /valid accent/);
	design.palette.light = '#ffffff';
	assert.throws(() => normalizeDesign(design, { publish: true }), /readable/);
});

test('saving a design keeps existing public topics until the saved version is published', async () => {
	const revision = '00000000-0000-4000-8000-000000000001';
	const state = { draft: null, published: null, revision };
	const db = {
		from: (table) => {
			assert.equal(table, 'portfolio_design');
			let columns;
			let changed;
			let expected;
			return {
				select(fields) {
					columns = fields;
					return this;
				},
				eq(field, value) {
					if (field === 'revision') expected = value;
					return this;
				},
				update(value) {
					changed = value;
					return this;
				},
				async maybeSingle() {
					if (expected && state.revision !== expected) return { data: null };
					Object.assign(state, changed);
					return { data: Object.fromEntries(columns.split(',').map((key) => [key, state[key]])) };
				}
			};
		}
	};
	const original = await publicDesign(db);
	const draft = defaultDesign([{ title: 'New private topic', detail: 'More information' }]);
	const saved = await saveDesign(db, { action: 'save', revision, draft });
	assert.deepEqual(await publicDesign(db), original);
	assert.equal((await saveDesign(db, { action: 'publish', revision })).status, 409);
	await saveDesign(db, { action: 'publish', revision: saved.entry.revision });
	assert.equal((await publicDesign(db)).topics[0].title, 'New private topic');
	await saveDesign(db, { action: 'restore', revision: state.revision });
	assert.deepEqual(await publicDesign(db), original);
	assert.equal(state.draft.topics[0].title, 'New private topic');
});

test('an inner route retains its required native layer and supports placement on both sides', () => {
	const design = defaultDesign();
	const header = { ...newSection('text', 'header'), spacing: 'small', surface: 'bordered' };
	const footer = newSection('exploring', 'footer');
	design.pages.about = [header, footer];
	assert.deepEqual(
		sectionsFor(design, 'about').map(({ id }) => id),
		['page-content', 'header', 'footer']
	);
	design.pages.about = moveSection(sectionsFor(design, 'about'), 0, 1);
	const validated = normalizeDesign(design);
	assert.deepEqual(
		validated.pages.about.map(({ id }) => id),
		['header', 'page-content', 'footer']
	);
	assert.equal(validated.pages.about[0].surface, 'bordered');
	design.pages.about[0].spacing = 'url(https://invalid.example)';
	assert.throws(() => normalizeDesign(design), /section appearance/);
	design.pages.about[0].spacing = 'small';
	design.pages.home.push({ id: 'page-content', type: 'page-content' });
	assert.throws(() => normalizeDesign(design), /original page/);
});

test('profile view inherits Home until edited, then normalizes and renders independently', () => {
	const design = defaultDesign();
	const first = design.pages.home[0].id;
	assert.equal(sectionsFor(design, 'home-profile')[0].id, first);
	design.pages['home-profile'] = moveSection(sectionsFor(design, 'home-profile'), 0, 2);
	const saved = normalizeDesign(design, { publish: true });
	assert.equal(sectionsFor(saved, 'home')[0].id, first);
	assert.notEqual(sectionsFor(saved, 'home-profile')[0].id, first);
	saved.pages['home-profile'] = saved.pages['home-profile'].filter(
		(block) => block.type !== 'contact'
	);
	assert.throws(() => normalizeDesign(saved, { publish: true }), /navigation/);
	delete saved.pages['home-profile'];
	assert.deepEqual(sectionsFor(saved, 'home-profile'), sectionsFor(saved, 'home'));
});
