const stages = {
	loopy: 0,
	university: 0.18,
	'music-player': 0.27,
	'frontend-apis': 0.38,
	student: 0.49,
	hackathons: 0.58,
	mentoring: 0.65,
	backend: 0.73,
	degree: 0.85,
	graduate: 1,
	next: 1
};
export function growthForChapter(chapter) {
	const maturity = stages[chapter] ?? 0.18;
	return {
		maturity,
		height: 0.88 + maturity * 0.12,
		gesture: 0.08 - maturity * 0.055,
		pace: 1.08 - maturity * 0.3
	};
}
export const storyEnding = {
	key: 'next',
	label: 'Ready for more.',
	details: 'The next chapter is still unwritten.'
};
