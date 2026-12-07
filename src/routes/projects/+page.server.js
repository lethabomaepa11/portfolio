import { error } from '@sveltejs/kit';

export const load = async ({ parent }) => {
	const { data: portfolio } = await parent();
	if (!portfolio.success) {
		throw error(503, 'Portfolio projects are temporarily unavailable.');
	}

	return { projects: portfolio.caseStudies ?? [], info: portfolio.info ?? {} };
};
