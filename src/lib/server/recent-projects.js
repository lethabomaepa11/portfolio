// Only reviewed projects can appear. Database rows supply identity, visibility and images.
const catalog = [
	[
		'nwu-vaal-gkss',
		'GKSS chapter portal',
		'Student project',
		'Built in 2025',
		'I built a student society portal that brings member activities and events into one place, with a reusable setup for other chapters.',
		'The portal grew out of my work with the Geekulcha Student Society at NWU Vaal. I brought its activities into a shared application and prepared self-hosting documentation so another chapter could set up its own copy.',
		['SvelteKit', 'Supabase', 'Tailwind CSS'],
		'nwu_vaal_gkss',
		'https://nwu-vaal-gkss.netlify.app/'
	],
	[
		'mosaic',
		'Mosaic',
		'Developer tools',
		'In development',
		'I’m building Mosaic, an application development ecosystem that connects a TypeScript framework, visual Studio and cloud workspace for turning requirements into working previews.',
		'Mosaic Framework connects domain models, database migrations, APIs and forms. Its CLI scaffolds applications, while Studio provides visual editing. Mosaic Cloud adds a workflow from a written brief to a structured specification and application preview. I’m developing the ecosystem around a shared application model so code, visual tools and generation can work together.',
		['TypeScript', 'Svelte', 'Hono', 'PostgreSQL'],
		'mosaic-apps',
		'https://cloud.mosaictalent.co.za/'
	],
	[
		'compoundhabits',
		'CompoundHabits',
		'Personal project',
		'In development',
		'I’m developing a habit journal that turns everyday reflections into reviewable activity entries, with server validation and safeguards against duplicate saves.',
		'Users write a reflection and receive suggested activities to review before saving. The server validates structured proposals and record ownership before writing data. Transactional, idempotent saves address a practical failure case where a repeated request could otherwise count the same activity twice.',
		['SvelteKit', 'Node.js', 'TypeScript'],
		'compoundhabits',
		'https://compoundhabits.mosaictalent.co.za/'
	],
	[
		'betterbudgets',
		'BetterBudgets',
		'Personal project',
		'Project snapshot',
		'A personal budgeting application that brings planned spending, recorded expenses and upcoming payments into one view.',
		'The application connects a spending plan with income, expenses and recurring payments so users can compare their intentions with recorded spending. The focus is a clear view of financial commitments and day-to-day budgeting.',
		['Next.js', 'TypeScript'],
		'betterbudgets',
		'https://betterbudgets.vercel.app/'
	],
	[
		'competitionos',
		'CompetitionOS',
		'Competition management',
		'Used for a company tournament',
		'A competition management application I used for my company’s FIFA tournament. It connects fixtures, scoring and progression with public results.',
		'Organisers manage competition setup and results, while teams and spectators use public competition views. Domain services separate competition rules, standings and progression from the interface, making those rules easier to follow as events move between stages.',
		['Next.js', 'TypeScript'],
		'competition-os',
		'https://compete-za.vercel.app/'
	],
	[
		'mosaictalent',
		'MosaicTalent',
		'Developer collaboration',
		'Project snapshot',
		'A developer collaboration application that connects profiles, skills and project opportunities, with a .NET backend and TypeScript frontend.',
		'Developers can present their skills and repository links alongside project opportunities. The application combines a Next.js interface with an ASP.NET Core backend and tenant-aware account flows. It explores how discovery and account context fit together in a collaboration product.',
		['C#', 'ASP.NET Core', 'TypeScript'],
		'mosaic-talent',
		'https://mosaictalent.co.za/'
	],
	[
		'colearnspace',
		'CoLearnSpace',
		'Learning',
		'Project snapshot',
		'A learning application that connects lessons with practical challenges, progress tracking and community feedback.',
		'Learners can move from course material to challenges, record progress and share work for feedback. Public reading is open, while contributions and progress require an account. The application treats offline reading and authenticated actions differently so private data and writes stay out of the public cache.',
		['SvelteKit', 'TypeScript'],
		'colearnspace',
		'https://colearn.mosaictalent.co.za/'
	]
];
const caseStudyNotes = {
	'nwu-vaal-gkss': {
		problem: 'Student society activities needed a shared home for members and events.',
		contributions: [
			'Built the NWU Vaal chapter portal as a student project.',
			'Prepared documentation for other chapters to host their own copy.'
		],
		decisions: [
			'Kept reuse and self-hosting part of the project scope, with setup documentation alongside the application.'
		]
	},
	mosaic: {
		problem:
			'Application development repeats the work of connecting a domain model to storage, APIs and interfaces. I’m exploring how a framework and cloud workspace can share that work.',
		contributions: [
			'Developing a TypeScript framework with a CLI and visual Studio.',
			'Developing Mosaic Cloud to translate a brief into a structured application specification and preview.'
		],
		decisions: [
			'Compile a structured specification into application metadata so generated output can be inspected and validated.',
			'Check generated specifications and exercise data operations against a temporary server before showing a preview.'
		]
	},
	compoundhabits: {
		problem:
			'Recording activity can become extra work. Natural-language capture needs a way to handle uncertain interpretations and repeated save requests.',
		contributions: [
			'Developing a reflection-to-activity workflow with review before saving.',
			'Implementing server-side proposal validation, ownership checks and transactional saves.'
		],
		decisions: [
			'Keep AI interpretation separate from database writes. The server validates a stored proposal before saving it.',
			'Make saves idempotent so retrying an entry does not create duplicate activity.'
		]
	},
	betterbudgets: {
		problem:
			'A spending total alone does not show how recorded expenses compare with a plan or upcoming commitments.'
	},
	competitionos: {
		contributions: ['Used CompetitionOS for an internal company FIFA tournament.'],
		problem:
			'Competition setup, registrations and results need to remain connected as an event progresses.',
		decisions: [
			'Keep standings and progression logic in domain services, separate from presentation.'
		]
	},
	mosaictalent: {
		problem:
			'Finding a collaborator requires context about skills, interests and the work available.',
		decisions: ['Keep frontend account context aligned with tenant-aware backend requests.']
	},
	colearnspace: {
		problem:
			'Learning material is more useful when learners can apply it, track progress and receive feedback.',
		decisions: [
			'Allow public reading while requiring an account for contributions and personal progress.',
			'Cache public learning material separately from authenticated pages and API requests.'
		]
	}
};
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
						'I’m connecting framework development, visual editing and cloud generation around a shared application model, with validation between a written brief and its preview.',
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
