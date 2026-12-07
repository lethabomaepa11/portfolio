import test from 'node:test';
import assert from 'node:assert/strict';
import { actionForChapter, randomStream, visitMotion } from '../src/lib/journey/motion.js';

test('a visit seed stabilizes motion without making separate visits identical', () => {
	const sample = (seed) => {
		const { detail, persona, ...profile } = visitMotion(seed);
		return [persona.id, profile, ...Array.from({ length: 12 }, () => detail())];
	};
	assert.deepEqual(sample([11, 22, 33, 44]), sample([11, 22, 33, 44]));
	assert.notDeepEqual(sample([11, 22, 33, 44]), sample([51, 62, 73, 84]));
	assert.deepEqual(
		new Set(
			[0x00000100, 0x00100000, 0x10000000, 0xf0000000].map(
				(word) => visitMotion([word, 42, 66, 99]).persona.id
			)
		),
		new Set(['ninja', 'spark', 'runner'])
	);
	assert.ok(randomStream([0, 0, 0, 0])() > 0);
});

test('the story actions follow chapter identities, including the two hackathon roles', () => {
	assert.equal(actionForChapter('loopy'), 'phone');
	assert.equal(actionForChapter('music-player'), 'music');
	assert.equal(actionForChapter('hackathons'), 'build');
	assert.equal(actionForChapter('mentoring'), 'mentor');
	assert.equal(actionForChapter('degree'), 'graduate');
	assert.equal(actionForChapter('graduate'), 'ship');
	assert.equal(actionForChapter('new chapter'), 'study');
});
