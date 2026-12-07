// Only reviewed projects can appear. Database rows supply identity, visibility and images.
const catalog = [
	[
		'nwu-vaal-gkss',
		'GKSS chapter portal',
		'Student project',
		'Built in 2025',
		'I built a portal for the Geekulcha Student Society at NWU Vaal to bring events and member activities together.',
		'I wanted other chapters to be able to run their own copy. I prepared self-hosting documentation for that purpose.',
		['SvelteKit', 'Supabase', 'Tailwind CSS'],
		'nwu_vaal_gkss'
	],
	[
		'mosaic',
		'Mosaic',
		'Developer tools',
		'In development',
		'Mosaic is an ecosystem for building applications in code, visually or from a written brief.',
		'Mosaic Framework connects TypeScript models, APIs and forms. Developers can use the CLI or design pages in Studio. In Mosaic Cloud, I’ve been testing how a prompt becomes an application specification that can be checked and previewed.',
		['TypeScript', 'Svelte', 'Hono', 'PostgreSQL'],
		'mosaic-apps',
		'https://cloud.mosaictalent.co.za/'
	],
	[
		'compoundhabits',
		'CompoundHabits',
		'Personal project',
		'In development',
		'I’m working on a habit journal that lets people describe what they did in their own words.',
		'A written reflection becomes suggested entries that users can review before saving. The app also supports planning future tasks and signing in without a password.',
		['SvelteKit', 'Node.js', 'TypeScript'],
		'compoundhabits',
		'https://compoundhabits.mosaictalent.co.za/'
	],
	[
		'betterbudgets',
		'BetterBudgets',
		'Personal project',
		'Project snapshot',
		'A budgeting project with a spending plan and views for income, expenses and upcoming payments.',
		'The budgeting screen lets someone set a plan and compare it with their recorded spending.',
		['Next.js', 'TypeScript'],
		'betterbudgets',
		'https://betterbudgets.vercel.app/'
	],
	[
		'competitionos',
		'CompetitionOS',
		'Competition management',
		'Project snapshot',
		'A project for organising competitions and following results.',
		'Organisers manage fixtures and results. Teams and spectators can follow the competition through public views.',
		['Next.js', 'TypeScript'],
		'competition-os',
		'https://compete-za.vercel.app/'
	],
	[
		'mosaictalent',
		'MosaicTalent',
		'Developer collaboration',
		'Project snapshot',
		'A collaboration project for developers looking for teammates and projects.',
		'Developer profiles connect project descriptions, skills and repository links, giving potential collaborators a way to explore each other’s work.',
		['C#', 'ASP.NET Core', 'TypeScript'],
		'mosaic-talent',
		'https://mosaictalent.co.za/'
	],
	[
		'colearnspace',
		'CoLearnSpace',
		'Learning',
		'Project snapshot',
		'A learning project that connects courses with challenges and a space to share projects.',
		'The portal groups courses, practical challenges and projects so learners can move between lessons and practice.',
		['SvelteKit', 'TypeScript'],
		'colearnspace',
		'https://colearn.mosaictalent.co.za/'
	]
];
export const projectCatalog = catalog.map(
	([slug, title, type, status, summary, solution, stack, repo, demoUrl]) => ({
		slug,
		title,
		type,
		status,
		summary,
		solution,
		stack,
		githubUrl: repo ? 'https://github.com/lethabomaepa11/' + repo : null,
		demoUrl: demoUrl ?? null,
		...(slug === 'mosaic'
			? {
					focus: 'Mosaic Framework and Mosaic Cloud',
					rationale:
						'I’m exploring two ways to build the same application. Developers can use the framework and visual Studio, or start with a brief in Mosaic Cloud and inspect the generated preview.',
					decisions: [
						'The cloud workflow checks the generated specification and runs data operations against a temporary server before showing the preview.'
					],
					docsUrl: 'https://docs-mosaic-apps.vercel.app/'
				}
			: {})
	})
);
export function publicProjects(rows) {
	return projectCatalog.flatMap((project) => {
		const aliases = { competitionos: 'competition-os', mosaic: 'mosaic-apps' };
		const row =
			rows.find((r) => r.slug === project.slug) ??
			rows.find((r) => aliases[project.slug] && r.slug === aliases[project.slug]);
		if (!row || row.confidential || row.featured === false) return [];
		const image =
			/^https:\/\/[a-z0-9-]+\.supabase\.co\/storage\/v1\/object\/public\/files\/projects\//.test(
				row.image
			)
				? row.image
				: null;
		return [
			{
				...project,
				id: row.id,
				slug: row.slug,
				image,
				description: project.summary,
				technologies: project.stack
			}
		];
	});
}
