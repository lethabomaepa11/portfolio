import { error, redirect } from '@sveltejs/kit';

export const load = async ({ params, parent }) => {
	if (params.slug === 'enterprise-membership-events') redirect(301, '/work/boxfusion');
	const { data } = await parent();
	const study = data.workCaseStudies?.find(({ slug }) => slug === params.slug);
	if (!study) error(404, 'Case study not found.');
	return { study };
};
