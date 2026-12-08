import test from 'node:test';
import { canGroup, layerOrder, placeSection, sectionChildren, importPageLayout, pageSnapshot, publicLayout, validDestination } from '../src/lib/portfolio-builder.js';

test('page JSON includes a configured action and hidden native layer, never private workspace settings', () => {
	const draft = defaultDesign([]);
	draft.pages.about = [
		{ id: 'page-content', type: 'page-content', hidden: true },
		{ ...newSection('action', 'contact-button'), destination: '#intro', variant: 'outline' }
	];
	draft.parts = {
		'builder-action-link@contact-button': { base: { color: '#1357bc' } },
		'workspace-signout': { phone: { 'padding-block': 12 } }
	};
	const normalized = normalizeDesign(draft, { publish: true });
	const json = pageSnapshot(normalized, 'about', [{ id: 'builder-action-link' }]);
	assert.equal(json.version, 1);
	assert.ok(json.sections.find((section) => section.id === 'page-content')?.hidden);
	assert.equal(json.sections.find((section) => section.id === 'contact-button')?.destination, '#intro');
	assert.deepEqual(Object.keys(json.parts), ['builder-action-link@contact-button']);
	assert.deepEqual(Object.keys(publicLayout(normalized).parts), ['builder-action-link@contact-button']);
	assert.deepEqual(pageSnapshot(normalized, 'workspace', [{ id: 'workspace-signout' }]).sections, []);
	for (const value of ['javascript:alert(1)', '//external.invalid', '/%5cexternal.invalid', '/\\external.invalid', 'https://user@external.invalid', 'http://external.invalid'])
		assert.equal(validDestination(value), false, value);
	assert.equal(validDestination('/projects?tag=javascript#results'), true);
	assert.equal(validDestination('https://github.com/'), true);
});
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

test('a page import validates and restores only the selected page layout', () => {
	const current = defaultDesign([{ title: 'Topic', detail: 'Do not replace' }]);
	current.parts = { 'site-brand': { base: { color: '#111111' } } };
	const button = { ...newSection('action', 'action-one'), destination: '/projects' };
	const source = { ...current, pages: { ...current.pages, about: [button] } };
	const snapshot = pageSnapshot(source, 'about', []);
	snapshot.topics = [];
	snapshot.palette = {};
	snapshot.parts = {};
	const restored = importPageLayout(current, 'about', snapshot);
	assert.deepEqual(restored.pages.home, current.pages.home);
	assert.equal(restored.pages.about.at(-1).destination, '/projects');
	assert.deepEqual(restored.palette, current.palette);
	assert.deepEqual(restored.topics, current.topics);
	assert.deepEqual(restored.parts, current.parts);
	assert.throws(() => importPageLayout(current, 'contact', snapshot), /selected/);
	assert.throws(() => importPageLayout(current, 'about', { ...snapshot, version: 2 }), /version 1/);
	assert.throws(() => importPageLayout(current, 'about', {
		...snapshot, sections: [{ ...button, destination: 'javascript:alert(1)' }]
	}), /valid page path/);
});

test('page JSON round-trips button, text and group instance styles without affecting other scopes', () => {
	const design = defaultDesign([]);
	const button = newSection('action', 'one-button');
	const group = newSection('group', 'one-group');
	design.pages.about = [group, { ...button, parent: group.id }, newSection('text', 'one-text')];
	design.pages.contact = [newSection('action', 'other-button')];
	const parts = {
		'builder-action-link@one-button': { phone: { 'padding-block': 20 } },
		'builder-group-title@one-group': { base: { 'font-size': 37 } },
		'reusablesection-p-3@one-text': { base: { 'font-size': 18 } },
		'builder-action-link@other-button': { base: { 'font-size': 23 } },
		'builder-action-link': { base: { 'font-size': 19 } },
		'workspace-signout': { base: { 'font-size': 17 } }
	};
	const snapshot = pageSnapshot({ ...design, parts }, 'about', []);
	assert.deepEqual(Object.keys(snapshot.instanceParts), ['builder-action-link@one-button', 'builder-group-title@one-group', 'reusablesection-p-3@one-text']);
	const shared = { ...design, parts, pages: { ...design.pages, contact: [button] } };
	assert.deepEqual(Object.keys(pageSnapshot(shared, 'about', []).instanceParts), ['builder-group-title@one-group', 'reusablesection-p-3@one-text']);
	const current = { ...design, parts: { ...parts, 'builder-group-title@one-group': { base: { 'font-size': 31 } } } };
	assert.deepEqual(importPageLayout(current, 'about', snapshot).parts, parts);
	assert.throws(() => importPageLayout(current, 'about', {
		...snapshot, sections: [...snapshot.sections, newSection('action', 'other-button')],
		instanceParts: { 'builder-action-link@other-button': { base: { 'font-size': 30 } } }
	}), /own supported blocks/);
	assert.throws(() => importPageLayout(current, 'about', {
		...snapshot, instanceParts: { 'workspace-signout@one-group': { base: { 'font-size': 40 } } }
	}), /own supported blocks/);
	assert.throws(() => importPageLayout(current, 'about', {
		...snapshot, instanceParts: { 'builder-action-link@one-button': { base: { 'font-size': 'bad' } } }
	}), /Invalid component style/);
});

test('layout groups persist reusable children and reject invalid parents', () => {
	const design = defaultDesign([]);
	const group = { ...newSection('group', 'layout-group'), layout: 'columns' };
	const button = newSection('action', 'action-one');
	const text = newSection('text', 'text-one');
	const original = [group, button, text];
	const moved = placeSection(original, button.id, group.id, true);
	const layout = normalizeDesign({ ...design, pages: { ...design.pages, about: moved } });
	assert.equal(sectionChildren(layout.pages.about, group.id)[0].id, button.id);
	assert.equal(layerOrder(layout.pages.about).findIndex((item) => item.id === button.id),
		layerOrder(layout.pages.about).findIndex((item) => item.id === group.id) + 1);
	assert.equal(canGroup('group'), false);
	assert.equal(placeSection(original, group.id, group.id, true), original);
	assert.throws(() => normalizeDesign({ ...design, pages: { ...design.pages, about: [group, { ...text, parent: 'unknown' }] } }), /group on this page/);
	assert.throws(() => normalizeDesign({ ...design, pages: { ...design.pages, about: [{ ...group, parent: group.id }] } }), /group on this page/);
	assert.throws(() => normalizeDesign({ ...design, pages: { ...design.pages, about: [{ ...group, layout: 'random' }] } }), /supported group layout/);
});

test('dropping onto a group appends after its last child regardless of source position', () => {
	const group = newSection('group', 'group-1');
	const child = { ...newSection('text', 'child-1'), parent: group.id };
	const early = newSection('action', 'early');
	const late = newSection('action', 'late');
	let blocks = [early, group, child, late];
	for (const source of [late, early]) blocks = placeSection(blocks, source.id, group.id, true);
	assert.deepEqual(sectionChildren(blocks, group.id).map((block) => block.id), ['child-1', 'late', 'early']);
	assert.equal(placeSection(blocks, early.id, group.id, true), blocks);
});

test('registered sections reorder, reuse, and preserve the homepage navigation anchors', () => {
	const design = defaultDesign([{ title: 'Cloud', detail: 'My cloud notes' }]);
	const original = design.pages.home.map(({ id }) => id);
	design.pages.home = moveSection(design.pages.home, 4, 1);
	design.pages.about = [newSection('text', 'custom-1'), newSection('exploring', 'custom-2')];
	assert.equal(normalizeDesign(design).pages.home[1].type, 'exploring');
	assert.equal(normalizeDesign(design).pages.about.at(-1).type, 'exploring');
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
		['page-content', 'education', 'career', 'links', 'header', 'footer']
	);
	design.pages.about = moveSection(sectionsFor(design, 'about'), 4, 0);
	const validated = normalizeDesign(design);
	assert.deepEqual(
		validated.pages.about.map(({ id }) => id),
		['header', 'page-content', 'education', 'career', 'links', 'footer']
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

test('native route parts stay bound to their registered template and keep legacy styling', () => {
	const design = defaultDesign();
	design.pages.about = [{ id: 'page-content', type: 'page-content', surface: 'muted' }];
	const existing = normalizeDesign(design);
	assert.equal(existing.pages.about[0].surface, 'muted');
	assert.equal(existing.pages.about[1].id, 'education');
	existing.pages.about = moveSection(existing.pages.about, 1, 0);
	assert.equal(normalizeDesign(existing).pages.about[0].id, 'education');
	for (const page of ['skills', 'services', 'contact', 'experience', 'projects', 'blog', 'work-detail', 'project-detail', 'blog-detail']) {
		assert.ok(sectionsFor(existing, page).some((part) => part.type === 'route-section'), page);
	}
	design.pages.blog = [{ id: 'education', type: 'route-section' }];
	assert.throws(() => normalizeDesign(design), /registered sections/);
	design.pages.blog = [{ id: 'posts-list', type: 'text', heading: 'Invalid' }];
	assert.throws(() => normalizeDesign(design), /registered sections/);
});
