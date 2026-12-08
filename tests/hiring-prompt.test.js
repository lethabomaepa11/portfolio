import assert from 'node:assert/strict';
import test from 'node:test';
import {
	advanceVisibleTime,
	hiringPromptDelay,
	normalizeHiringPrompt
} from '../src/lib/hiring-prompt.js';
import { defaultDesign, normalizeDesign } from '../src/lib/portfolio-builder.js';
test('hiring delay counts visible time and excludes hidden time', () => {
	let elapsed = 0;
	for (let i = 0; i < 79; i++) elapsed = advanceVisibleTime(elapsed, 250, true);
	assert.ok(elapsed < hiringPromptDelay);
	assert.equal(advanceVisibleTime(elapsed, 60_000, false), elapsed);
	assert.equal(advanceVisibleTime(elapsed, 250, true), hiringPromptDelay);
});
test('target role settings survive design publication without changing profile copy', () => {
	const settings = { enabled: true, targetRole: 'graduate software engineering' };
	assert.deepEqual(
		normalizeDesign({ ...defaultDesign([]), hiringPrompt: settings }, { publish: true })
			.hiringPrompt,
		settings
	);
	assert.deepEqual(normalizeHiringPrompt({ enabled: false, targetRole: ' junior ' }), {
		enabled: false,
		targetRole: 'junior'
	});
	for (const invalid of [
		{ targetRole: 'junior' },
		{ enabled: true, targetRole: '' },
		{ enabled: true, targetRole: 'x'.repeat(65) }
	])
		assert.throws(() => normalizeHiringPrompt(invalid));
});
