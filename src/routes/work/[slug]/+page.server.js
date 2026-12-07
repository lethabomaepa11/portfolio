import { error, redirect } from '@sveltejs/kit';
import { professionalCaseStudy } from '$lib/server/portfolio-content.js';

export const load = ({ params }) => {
	if (params.slug === 'enterprise-membership-events') redirect(301, '/work/boxfusion');
	if (params.slug !== professionalCaseStudy.slug) {
		throw error(404, 'Case study not found.');
	}
	return { study: professionalCaseStudy };
};
