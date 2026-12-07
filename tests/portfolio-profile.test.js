import assert from 'node:assert/strict';
import test from 'node:test';
import { profile } from '../src/lib/server/portfolio-content.js';
import { readPublicProfile, writeEditorProfile } from '../src/lib/server/portfolio-profile.js';

test('profile drafts are private until publish and survive a restore', async () => {
	const initialRevision = '00000000-0000-4000-8000-000000000001';
	const row = {
		id: 1,
		draft: { headline: '', about: '' },
		published: null,
		revision: initialRevision
	};
	const readColumns = [];
	const backend = {
		from(table) {
			assert.equal(table, 'portfolio_profile_copy');
			let changes;
			let columns;
			const conditions = {};
			return {
				select(value) {
					columns = value;
					readColumns.push(value);
					return this;
				},
				update(value) {
					changes = value;
					return this;
				},
				eq(key, value) {
					conditions[key] = value;
					return this;
				},
				async maybeSingle() {
					if (Object.entries(conditions).some(([key, value]) => row[key] !== value)) {
						return { data: null };
					}
					Object.assign(row, changes);
					return { data: Object.fromEntries(columns.split(',').map((key) => [key, row[key]])) };
				}
			};
		}
	};
	const draft = { headline: 'New headline', about: 'New About text' };
	assert.equal(
		(await writeEditorProfile(backend, { action: 'publish', revision: initialRevision })).status,
		400
	);
	await writeEditorProfile(backend, { action: 'save', draft, revision: initialRevision });
	readColumns.length = 0;
	assert.deepEqual(await readPublicProfile(backend), profile);
	assert.deepEqual(readColumns, ['published']);
	assert.equal(
		(await writeEditorProfile(backend, { action: 'publish', revision: initialRevision })).status,
		409
	);
	await writeEditorProfile(backend, {
		action: 'publish',
		revision: row.revision,
		draft: { headline: 'Do not publish unsaved request fields' }
	});
	assert.deepEqual(await readPublicProfile(backend), { ...profile, ...draft });
	await writeEditorProfile(backend, { action: 'restore', revision: row.revision });
	assert.deepEqual(await readPublicProfile(backend), profile);
	assert.deepEqual(row.draft, draft);
});
