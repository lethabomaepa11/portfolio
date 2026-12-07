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
		id: 'loopy',
		category: 'First lines of code',
		title: 'I started writing websites on my phone',
		organization: 'Grade 11 and 12',
		dates: '2020–2021',
		description:
			'I taught myself PHP, MySQL and JavaScript. Loopy Web Projects gave me a place to try ideas: a searchable project hub, a social app prototype and a mock banking app. I was learning how a page, a database and a login all fit together.',
		links: [
			{
				label: 'See Loopy Web Projects',
				url: 'https://github.com/lethabomaepa11/Loopy-Web-Projects'
			}
		]
	},
	{
		id: 'university',
		category: 'University',
		title: 'I learned the fundamentals and kept building on my own',
		organization: 'North-West University, Vaal',
		dates: 'University years',
		description:
			'Studying IT gave me a more structured way to solve problems. I kept teaching myself outside lectures through side projects, group work and hackathons. I wanted to see how each new idea held up in something I could build and use.'
	},
	{
		id: 'music-player',
		category: 'Building in public',
		title: 'I built a music player on YouTube',
		organization: 'Loopy Music Player',
		dates: '2024',
		description:
			'I built a browser music player with HTML, CSS and JavaScript and recorded the build. It was a chance to show the process, not just the finished screen.',
		links: [
			{
				label: 'See the music player code',
				url: 'https://github.com/lethabomaepa11/LoopyMusicPlayer'
			},
			{ label: 'Watch the build', url: 'https://www.youtube.com/watch?v=um33POSV_YE&t=3903s' }
		]
	},
	{
		id: 'frontend-apis',
		category: 'Frontend to full stack',
		title: 'Svelte made me curious about what happens behind the screen',
		organization: 'React, Svelte and REST APIs',
		dates: 'During university',
		description:
			'I learned React, then Svelte. Svelte projects pushed me to get more comfortable with REST APIs: how the frontend asks for data, what a useful response looks like, and how to handle things when the request fails.'
	},
	{
		id: 'student',
		category: 'Student leadership',
		title: 'I started building for people on campus',
		organization: 'Geekulcha Student Society, NWU Vaal',
		dates: 'Oct 2024 – Oct 2025',
		description:
			'As Tech & Innovation Lead, I built a portal to bring chapter events and member activities together. I also started Dev Unity to help IT students across year levels learn from each other.'
	},
	{
		id: 'hackathons',
		category: 'Hackathons',
		title: 'Building under a deadline, then coming back as a mentor',
		organization: 'G20 Tourism Hackathon and Geekulcha',
		dates: '2025–2026',
		description:
			'In 2025, I worked on Kasikhaya, a tourism project for the G20 Tourism Hackathon, and built AgroConnectSA with a team at the Geekulcha Annual Hackathon. Working under a deadline taught me to agree on the problem, cut scope and give the team something it could demonstrate.',
		proof:
			'I returned to a Geekulcha hackathon as a mentor in 2026. Helping other teams work through their ideas showed me how much I enjoy solving problems with people, not just writing code.'
	},
	{
		id: 'backend',
		category: 'Backend engineering',
		title: 'I took what I learned about APIs into C# and Java',
		organization: 'C# and Java Spring Boot',
		dates: 'Before graduating',
		description:
			'I picked up C# and Java with Spring Boot. My focus shifted from getting the screen to work to thinking about how the server should handle requests, business rules and data.'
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
		id: 'graduate',
		category: 'Employment',
		title: profile.role,
		organization: profile.employer,
		dates: 'Feb 2026 – present',
		description:
			'The graduate programme deepened my experience with C#, ABP and enterprise development. I work with analysts and stakeholders to clarify what a change should achieve, then turn that into practical frontend and backend work.',
		proof:
			'I help validate changes before release, investigate problems afterward, and use that feedback to improve the next iteration.'
	}
];
export const professionalCaseStudy = {
	slug: 'boxfusion',
	organization: profile.employer,
	role: profile.role,
	dates: careerHighlights.find(({ id }) => id === 'graduate').dates,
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
