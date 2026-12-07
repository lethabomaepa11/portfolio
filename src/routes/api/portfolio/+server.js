import {readProject} from '$lib/server/project-fields.js';
import { json } from '@sveltejs/kit';
import { publicProjects } from '$lib/server/recent-projects.js';
import {
	profile,
	careerHighlights,
	professionalCaseStudy,
	skillGroups,
	interests,
	services
} from '$lib/server/portfolio-content.js';

export const GET = async ({ locals: { supabase }, fetch, url }) => {
	let rows;
	if (supabase) {
		const result = await supabase
			.from('projects')
			.select('*')
			.order('created_at', { ascending: false });
		if (!result.error) rows = result.data.map(readProject);
	}
	if (!rows && ['localhost', '127.0.0.1'].includes(url.hostname)) {
		try {
			const response = await fetch(profile.website + '/api/portfolio');
			const source = await response.json();
			if (source.success) rows = source.projects;
		} catch {
			/* The verified profile remains available offline. */
		}
	}
	const projects = publicProjects(rows ?? []);
	return json({
		success: true,
		info: profile,
		projects,
		caseStudies: projects,
		careerHighlights,
		professionalCaseStudy,
		skillGroups,
		interests,
		services,
		skills: skillGroups.flatMap((group) =>
			group.items.map((name) => ({ name, category: group.name }))
		),
		projectsAvailable: Boolean(rows)
	});
};
