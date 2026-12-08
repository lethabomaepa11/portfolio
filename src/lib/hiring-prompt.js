export const hiringPromptDelay = 20_000;
export const defaultHiringPrompt = Object.freeze({ enabled: true, targetRole: 'junior' });
export function normalizeHiringPrompt(input) {
	if (input === undefined) return undefined;
	if (
		!input ||
		typeof input !== 'object' ||
		Array.isArray(input) ||
		typeof input.enabled !== 'boolean' ||
		typeof input.targetRole !== 'string'
	)
		throw Error('Invalid hiring prompt settings.');
	const targetRole = input.targetRole.trim();
	if (!targetRole || targetRole.length > 64 || /[\x00-\x1f\x7f]/.test(targetRole))
		throw Error('Use between 1 and 64 characters for the target role.');
	return { enabled: input.enabled, targetRole };
}
export function advanceVisibleTime(elapsed, delta, visible) {
	return elapsed + (visible ? Math.max(0, Math.min(delta, 1000)) : 0);
}
