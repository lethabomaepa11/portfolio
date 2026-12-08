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
	graduate: 'ship',
	next: 'next'
});

const persona = Object.freeze({
	id: 'lethabo',
	suit: 0x3e555e,
	accent: 0xb5c8bd,
	speed: 1,
	energy: 0.12
});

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
		persona,
		phase: next() * Math.PI * 2,
		pace: 1,
		direction: 1,
		orbit: 0,
		detail: next
	};
}

export function actionForChapter(key) {
	return Object.hasOwn(chapterActions, key) ? chapterActions[key] : 'study';
}
