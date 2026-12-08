import test from 'node:test';
import assert from 'node:assert/strict';
import { actionForChapter, randomStream, visitMotion } from '../src/lib/journey/motion.js';

test('character identity stays consistent while incidental details retain a stable seed', () => {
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
		new Set(['lethabo'])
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

import { growthForChapter, storyEnding } from '../src/lib/journey/growth.js';
import { jointPosition } from '../src/lib/journey/character.js';
import { Vector3 } from 'three';
test('growth retains stature and calmer gestures through the open ending', () => {
	const early = growthForChapter('loopy'),
		late = growthForChapter('graduate');
	assert.ok(late.height > early.height);
	assert.ok(late.gesture < early.gesture);
	assert.ok(late.pace < early.pace);
	assert.deepEqual(growthForChapter('next'), late);
	assert.equal(actionForChapter(storyEnding.key), 'next');
});
test('joint solver preserves limb lengths for reachable hand targets', () => {
	const shoulder = new Vector3(0.23, 1.55, 0);
	for (const target of [new Vector3(0.075, 1.24, 0.35), new Vector3(0.24, 1.02, 0.1)]) {
		const elbow = jointPosition(shoulder, target, new Vector3(1, 0, -0.65), 0.31, 0.285);
		assert.ok(Math.abs(elbow.distanceTo(shoulder) - 0.31) < 0.00001);
		assert.ok(Math.abs(elbow.distanceTo(target) - 0.285) < 0.00001);
	}
});

import { storyVariant } from '../src/lib/journey/variant.js';
test('random byte selection gives both story styles equal coverage', () => {
	const choices = Array.from({ length: 256 }, (_, i) => storyVariant(i));
	assert.equal(choices.filter((style) => style === '3d').length, 128);
	assert.equal(choices.filter((style) => style === 'illustrated').length, 128);
});
