import { readProject } from '$lib/server/project-fields.js';
import { json } from '@sveltejs/kit';
import { publicProjects } from '$lib/server/recent-projects.js';
import { loadPortfolioResume } from '$lib/server/portfolio-resume.js';
import { readPublicProfile } from '$lib/server/portfolio-profile.js';
import { publicDesign } from '$lib/server/portfolio-design.js';
import { readPublicPortfolioEntries } from '$lib/server/portfolio-entries.js';
import { profile, skillGroups, services } from '$lib/server/portfolio-content.js';

export const GET = async ({ locals: { supabase }, fetch, url }) => {
	const entries = Promise.all([
		readPublicPortfolioEntries(supabase, 'work'),
		readPublicPortfolioEntries(supabase, 'experience'),
		readPublicProfile(supabase),
		publicDesign(supabase)
	]);
	let rows;
	let resume = null;
	if (supabase) {
		const [result, storedResume] = await Promise.all([
			supabase.from('projects').select('*').order('created_at', { ascending: false }),
			loadPortfolioResume(supabase)
		]);
		resume = storedResume;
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
	const [workCaseStudies, experienceEntries, publicProfile, design] = await entries;
	return json({
		success: true,
		info: { ...publicProfile, resume },
		projects,
		caseStudies: projects,
		careerHighlights: experienceEntries,
		workCaseStudies,
		professionalCaseStudy: workCaseStudies[0] ?? null,
		skillGroups,
		interests: design.topics,
		design,
		services,
		skills: skillGroups.flatMap((group) =>
			group.items.map((name) => ({ name, category: group.name }))
		),
		projectsAvailable: Boolean(rows)
	});
};
