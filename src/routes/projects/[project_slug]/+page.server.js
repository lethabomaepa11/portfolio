import { error } from '@sveltejs/kit';

export const load = async ({ params, parent }) => {
	const { data: portfolio } = await parent();
	const project = (portfolio.caseStudies ?? []).find((entry) => entry.slug === params.project_slug);
	if (!project) throw error(404, 'Project not found.');
	return { project };
};
