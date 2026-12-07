const chapterActions = Object.freeze({
	loopy: 'phone',
	university: 'study',
	'music-player': 'music',
	'frontend-apis': 'request',
	student: 'team',
	hackathons: 'build',
	mentoring: 'mentor',
	backend: 'server',
	degree: 'graduate',
	graduate: 'ship'
});

const personas = Object.freeze([
	{ id: 'ninja', suit: 0x262b53, accent: 0x69efdf, speed: 1.24, energy: 0.7 },
	{ id: 'spark', suit: 0xe4693c, accent: 0xffcc70, speed: 0.96, energy: 1.2 },
	{ id: 'runner', suit: 0x4474dd, accent: 0xcd88ff, speed: 1.1, energy: 1 }
]);

export function randomStream(seed) {
	let state = Uint32Array.from(seed);
	if (state.length !== 4 || state.every((entry) => entry === 0)) {
		state = new Uint32Array([1, 8, 17, 24]);
	}
	return () => {
		const t = (state[0] ^ (state[0] << 11)) >>> 0;
		state[0] = state[1];
		state[1] = state[2];
		state[2] = state[3];
		state[3] = (state[3] ^ (state[3] >>> 19) ^ t ^ (t >>> 8)) >>> 0;
		return state[3] / 4294967296;
	};
}

export function visitMotion(seed) {
	const next = randomStream(seed);
	return {
		persona: personas[Math.floor(next() * personas.length)],
		phase: next() * Math.PI * 2,
		pace: 0.84 + next() * 0.36,
		direction: next() > 0.5 ? 1 : -1,
		orbit: 0.17 + next() * 0.18,
		detail: next
	};
}

export function actionForChapter(key) {
	return Object.hasOwn(chapterActions, key) ? chapterActions[key] : 'study';
}
