const stage = (project) => {
	if (project.status === 'Built in 2025') return 'completed';
	if (['In development', 'Being refocused'].includes(project.status)) return 'developing';
	if (project.status === 'Used for a company tournament') return 'used';
	return 'other';
};
export function projectGroups(projects) {
	return [
		['completed', 'Completed student work'],
		['developing', 'In development'],
		['used', 'Used in practice'],
		['other', 'Other projects']
	]
		.map(([key, title]) => ({ key, title, items: projects.filter((p) => stage(p) === key) }))
		.filter((group) => group.items.length);
}
