export const profile = {
	name: 'Lethabo Maepa',
	location: 'Gauteng, South Africa',
	role: 'Graduate Software Engineer',
	employer: 'Boxfusion',
	github: 'https://github.com/lethabomaepa11',
	linkedin: 'https://www.linkedin.com/in/lethabomaepa11/',
	website: 'https://lethabomaepa.netlify.app',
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
			'I turn stakeholder feedback into practical changes across the frontend and backend. I work with analysts to clarify requirements, implement and review changes, and help test them before release.',
		proof:
			'I also investigate production issues and help the team carry fixes and feedback into the next iteration.'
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
		title: 'Improving developer workflows',
		organization: 'Open-source contribution',
		dates: '2026',
		description:
			'I contributed usability improvements that help developers find what they need and reuse work instead of rebuilding it.'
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
	title: 'Making enterprise software easier to use and support',
	summary:
		'I help turn business requirements into usable software. My work spans discovery, frontend and backend changes, testing with users, and investigating issues after release.',
	contributions: [
		{
			title: 'Turning requirements into usable software',
			detail:
				'I work with analysts and stakeholders to clarify what a change needs to accomplish. I turn those conversations into smaller pieces of work and implement changes across the interface and backend so the software reflects how people actually do the job.'
		},
		{
			title: 'Improving software that people already rely on',
			detail:
				'I trace how existing applications behave before changing them. I use code review and feedback from colleagues to simplify changes, catch edge cases, and leave the code easier for the next person to maintain.'
		},
		{
			title: 'Following through after release',
			detail:
				'I help test changes, reproduce issues, and work through fixes. Feedback from testing and production informs what we improve next, rather than treating a release as the end of the work.'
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
