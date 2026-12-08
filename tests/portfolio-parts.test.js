import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, globSync } from 'node:fs';
import { parse } from 'svelte/compiler';
import { partIds } from '../src/lib/part-ids.js';
import { partCss } from '../src/lib/part-styles.js';
import { defaultDesign, normalizeDesign } from '../src/lib/portfolio-builder.js';

test('public template elements have unique registered component IDs', () => {
	const ids = [];
	for (const file of globSync('src/**/*.svelte').map((p) => p.replaceAll('\\', '/'))) {
		if (
			!/^src\/(routes\/(?!editor)|lib\/(pages|journey|components\/portfolio|custom_components\/(Footer|ModeToggle|TrixDisplay)))/.test(
				file
			) ||
			/Editor.svelte|PortfolioBlockFrame/.test(file)
		)
			continue;
		function visit(node) {
			if (!node || typeof node !== 'object') return;
			if (['RegularElement', 'SvelteElement'].includes(node.type)) {
				const id = node.attributes.find((a) => a.name === 'data-part')?.value?.[0]?.data;
				if (id) ids.push(id);
				else
					assert.ok(
						/^(path|defs|stop|circle|g|line|polygon|rect|source|br|option|use|meta|link|title|script|style|linearGradient|clipPath|ellipse|polyline|tspan|animate)$/.test(
							node.name
						),
						file + ' ' + node.name
					);
			}
			for (const [key, child] of Object.entries(node))
				if (!['expression', 'attributes', 'metadata', 'loc'].includes(key)) visit(child);
		}
		visit(parse(readFileSync(file, 'utf8'), { modern: true }).fragment);
	}
	assert.deepEqual(ids.sort(), partIds.filter((id) => !id.startsWith('workspace-')));
	assert.equal(new Set(ids).size, ids.length);
});
test('component settings round trip through publication and reject arbitrary CSS', () => {
	const design = defaultDesign([]);
	const parts = { 'home-h1': { base: { 'font-size': 48 }, phone: { 'font-size': 28 } } };
	assert.deepEqual(normalizeDesign({ ...design, parts }, { publish: true }).parts, parts);
	assert.match(partCss(parts), /48px.*@media .*640px.*28px/);
	for (const invalid of [
		{ unknown: {} },
		{ 'home-h1': { base: { color: '</style>' } } },
		{ 'home-h1': { base: { gap: 999 } } },
		{ 'home-h1': { x: {} } }
	])
		assert.throws(() => partCss(invalid));
});
test('record overrides target only a safe, stable record key', () => {
	assert.match(partCss({ 'home-article@my-work': { base: { gap: 8 } } }), /data-record="my-work"/);
	assert.throws(() => partCss({ 'home-article@invalid]': { base: { gap: 8 } } }));
	assert.match(partCss({ 'home-h1': { base: { color: '#1357bc' }, phone: { display: 'none' } } }), /#1357bc.*display:none/);
	assert.throws(() => partCss({ 'workspace-signout': { base: { display: 'none' } } }));
});
