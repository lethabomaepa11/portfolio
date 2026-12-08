import assert from 'node:assert/strict';
import test from 'node:test';
import { projectGroups } from '../src/lib/project-groups.js';
test('every project appears exactly once even when its status is new', () => {
	const projects = [
		'Built in 2025',
		'In development',
		'Being refocused',
		'Used for a company tournament',
		'Project snapshot',
		'Future reviewed status'
	].map((status, id) => ({ status, id }));
	const groups = projectGroups(projects);
	assert.deepEqual(
		groups.flatMap((g) => g.items.map((p) => p.id)).sort(),
		projects.map((p) => p.id)
	);
	assert.equal(
		groups.find((g) => g.key === 'used').items[0].status,
		'Used for a company tournament'
	);
});
