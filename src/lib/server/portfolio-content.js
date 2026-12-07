export const profile = {
	name: 'Lethabo Maepa',
	location: 'Gauteng, South Africa',
	role: 'Graduate Software Engineer',
	employer: 'Boxfusion',
	github: 'https://github.com/lethabomaepa11',
	linkedin: 'https://www.linkedin.com/in/lethabomaepa11/',
	website: 'https://lethabomaepa.netlify.app',
	resume: '/lethabo-maepa-cv.pdf',
	degree: 'BSc Information Technology',
	university: 'North-West University',
	intro:
		'I’m an early-career software engineer working on enterprise applications. I talk with the people who use the software, implement changes across the stack and help resolve problems after release.',
	about:
		'At North-West University’s Vaal campus, I worked on group projects, took part in hackathons and built a portal for our student society. I also started Dev Unity to help IT students in different years learn from one another.',
	growth:
		'At Boxfusion, I’ve learned to ask how people do their work before deciding what to change. Working on both new and existing applications has made me especially curious about backend design, automation and developer tools.',
	education:
		'I completed my studies in 2025. My qualification was confirmed in January 2026, and I graduated in July 2026.'
};
profile.headline = profile.role + ' at ' + profile.employer;
export const careerHighlights = [
	{
		id: 'graduate',
		category: 'Employment',
		title: profile.role,
		organization: profile.employer,
		dates: 'Feb 2026 – present',
		description:
			'I joined a 12-month graduate programme on 1 February 2026. I work with analysts, stakeholders and other developers on new and existing enterprise applications.',
		proof:
			'I contributed to a team release in September 2026 and supported testing, production fixes and further changes.'
	},
	{
		id: 'student',
		category: 'Student leadership',
		title: 'Tech & Innovation Lead',
		organization: 'Geekulcha Student Society, NWU Vaal',
		dates: 'Oct 2024 – Oct 2025',
		description:
			'I led technology and innovation activities for the campus chapter. In 2025 I built a student society portal to bring events and member activities together.'
	},
	{
		id: 'degree',
		category: 'Education',
		title: profile.degree,
		organization: profile.university + ' (Vanderbijlpark campus)',
		dates: 'Studies completed in 2025',
		description: profile.education
	},
	{
		id: 'shesha-contributions',
		category: 'Open-source contributions',
		title: 'Form designer tooling',
		organization: 'Shesha Framework',
		dates: '2026',
		description:
			'I submitted two pull requests: a searchable Layers panel for the form designer and component copy and paste across forms.',
		links: [
			{ label: 'Layers panel PR', url: 'https://github.com/shesha-io/shesha-framework/pull/5699' },
			{ label: 'Copy and paste PR', url: 'https://github.com/shesha-io/shesha-framework/pull/5730' }
		]
	},
	{
		id: 'community',
		category: 'Student initiative',
		title: 'Dev Unity',
		organization: 'NWU Vaal',
		dates: '2025',
		description:
			'I started Dev Unity to connect IT students across year levels and encourage them to learn together.'
	}
];
export const professionalCaseStudy = {
	slug: 'boxfusion',
	organization: profile.employer,
	role: profile.role,
	dates: careerHighlights[0].dates,
	title: 'From requirements to production support',
	summary:
		'I’ve worked on an application our team released to production, helped improve existing software after on-site discovery and contributed a developer tool that colleagues took forward.',
	contributions: [
		{
			title: 'Membership and events',
			detail:
				'I worked with analysts, stakeholders and other developers to turn manual processes into steps people could complete online. I contributed to development, demonstrations and user acceptance testing. Our team released the first version in September 2026, and I helped investigate issues after launch.'
		},
		{
			title: 'Agricultural operations',
			detail:
				'I spent time on site learning how people worked before making changes to existing applications. I contributed to reporting, access control and operational workflows. Feedback from code review helped me simplify a reporting change.'
		},
		{
			title: 'AI-assisted developer tooling',
			detail:
				'I created and tested an initial tool to help developers work with forms. It became part of our shared tooling. I handed it over to another developer, and the team continued to refine it.'
		}
	]
};
export const skillGroups = [
	[
		'Backend',
		'Professional experience',
		['C#', 'ASP.NET Core', 'REST APIs', 'Shesha', 'ABP', 'Python', 'Flask']
	],
	['Frontend', 'Professional experience', ['React', 'Next.js', 'TypeScript', 'JavaScript']],
	[
		'Data',
		'Professional experience',
		['SQL Server', 'NHibernate', 'LINQ', 'Database migrations', 'Alembic']
	],
	[
		'Delivery and collaboration',
		'Professional experience',
		[
			'Requirements discovery',
			'Domain modelling',
			'Git',
			'Azure DevOps',
			'Code review',
			'QA and UAT support',
			'Technical documentation',
			'Claude Code'
		]
	],
	[
		'Personal projects',
		'Tools I’ve used outside work',
		['SvelteKit', 'Node.js', 'Gemini API', 'GroqCloud']
	],
	[
		'Infrastructure',
		'Learning and experimentation',
		['Ubuntu', 'SSH', 'Oracle Cloud VM', 'Docker', 'CI/CD', 'Sandboxing']
	]
].map(([name, description, items]) => ({ name, description, items }));
export const interests = [
	{
		title: 'Cloud infrastructure',
		detail:
			'I’ve been learning to administer an Ubuntu VM and exploring how to run workloads with limited resources.'
	},
	{
		title: 'Developer execution environments',
		detail:
			'I’d like to explore how a job queue could run code in isolated environments with time and resource limits.'
	},
	{
		title: 'Real-time systems',
		detail:
			'One idea I’d like to explore is a coding competition where developers solve practical challenges at the same time.'
	}
];
export const services = [
	{
		title: 'Requirements discovery',
		text: 'I join workshops and walkthroughs with analysts and stakeholders to understand the rules behind a change.'
	},
	{
		title: 'Full-stack development',
		text: 'I work on data models, APIs and interfaces in new applications and existing codebases.'
	},
	{
		title: 'Testing and support',
		text: 'I investigate issues raised in testing and production, then work with the team to check fixes.'
	},
	{
		title: 'Developer tools',
		text: 'I write technical documentation and have contributed AI-assisted tools that other developers can build on.'
	}
];
