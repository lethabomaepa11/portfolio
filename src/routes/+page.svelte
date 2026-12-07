<script>
	import { page } from '$app/state';
	import { getContext } from 'svelte';
	import { canvasContext } from '$lib/portfolio-canvas.js';
	import { resolve } from '$app/paths';
	import Seo from '$lib/custom_components/SEO.svelte';
	import Contact from '$lib/pages/Contact.svelte';
	import Experience from '$lib/pages/Experience.svelte';
	import PortfolioSequence from '$lib/components/portfolio/PortfolioSequence.svelte';
	import CaseStudyCard from '$lib/components/portfolio/CaseStudyCard.svelte';
	import ReusableSection from '$lib/components/portfolio/ReusableSection.svelte';
	import PortfolioBlockFrame from '$lib/components/portfolio/PortfolioBlockFrame.svelte';
	import { defaultDesign, sectionRegistry, sectionsFor } from '$lib/portfolio-builder.js';
	import { trackRecruiterAction } from '$lib/recruiter-tools.js';
	import { ArrowUpRight, ArrowDown } from 'lucide-svelte';
	let { data } = $props();
	const pageData = $derived(data.data ?? {});
	const info = $derived(pageData.info ?? {});
	const work = $derived(pageData.workCaseStudies ?? []);
	const canvas = getContext(canvasContext);
	const design = $derived(canvas?.design ?? pageData.design ?? defaultDesign(pageData.interests));

	const projects = $derived(pageData.caseStudies ?? []);
	const featured = $derived(
		['mosaic', 'mosaic-apps', 'nwu-vaal-gkss', 'compoundhabits']
			.map((key) => projects.find((p) => p.slug === key))
			.filter(Boolean)
	);
	let selected = $state('');
	const current = $derived(featured.find((p) => p.slug === selected) ?? featured[0] ?? projects[0]);
	const profile = $derived(page.url.searchParams.get('view') === 'profile');
</script>

<Seo title="Software Engineer" desc={info.headline + ' · ' + info.location + '. ' + info.intro} />
{#if !page.url.searchParams.has('studioCanvas')}
	<PortfolioSequence kind="opening" name={info.name} />
{/if}
<div class="portfolio" class:profile>
	{#snippet introSection()}
		<header class="opening">
			<div class="identity">
				<p class="location">{info.location}</p>
				<h1>{info.name}<br /><span>Software engineer</span></h1>
				<p class="role">{info.headline}</p>
				<p class="lead">{info.intro}</p>
				<nav aria-label="Introduction">
					<a class="action" href="#professional-work">My work <ArrowDown size={17} /></a>
					<a href="#experience">My story</a><a href={info.github}>GitHub ↗</a><a
						href={info.linkedin}>LinkedIn ↗</a
					>
					{#if info.resume}
						<a
							href={info.resume}
							target="_blank"
							rel="noreferrer"
							onclick={() => trackRecruiterAction('hero_resume', { source: 'home' })}>CV ↗</a
						>
					{/if}
				</nav>
			</div>
			{#if current}
				<div class="showcase">
					<div class="choices" aria-label="Featured projects" role="group">
						{#each featured as item (item.slug)}
							<button
								aria-pressed={current.slug === item.slug}
								onclick={() => (selected = item.slug)}
								>{item.slug === 'nwu-vaal-gkss' ? 'GKSS' : item.title}</button
							>
						{/each}
					</div>
					<a
						class="visual"
						href={'/projects/' + current.slug}
						aria-label={'Read about ' + current.title}
					>
						{#if current.image}<img
								src={current.image}
								alt={current.title + ' project image'}
								fetchpriority="high"
							/>{:else}<strong>{current.title}</strong>{/if}
					</a>
					<div class="caption" aria-live="polite">
						<small class="muted mb-1 block">{current.status}</small>
						<a href={'/projects/' + current.slug}
							>{current.focus ?? current.title} <ArrowUpRight size={18} /></a
						>
						<p>{current.rationale ?? current.summary}</p>
					</div>
				</div>
			{/if}
		</header>
	{/snippet}
	{#snippet workSection()}
		{#if work.length}
			<section id="professional-work" class="split">
				<div><h2>Professional work</h2></div>
				<div class="space-y-6">
					{#each work as study (study.slug)}
						<article>
							<p class="muted">{[study.organization, study.dates].filter(Boolean).join(' / ')}</p>
							<h3>{study.title}</h3>
							<p>{study.summary}</p>
							<a href={resolve('/work/[slug]', { slug: study.slug })}>Read case study</a>
						</article>
					{/each}
				</div>
			</section>
		{/if}
	{/snippet}
	{#snippet projectsSection()}
		<section id="projects">
			<div class="heading">
				<h2>More projects</h2>
				<a href="/projects">All projects ({projects.length}) →</a>
			</div>
			{#each projects.filter((p) => !featured.includes(p)).slice(0, 4) as project (project.slug)}
				<CaseStudyCard {project} compact />
			{:else}<p>Browse the project collection.</p>{/each}
		</section>
	{/snippet}
	{#snippet experienceSection()}
		<Experience {pageData} home />
	{/snippet}
	{#snippet aboutSection()}
		<section id="about" class="split">
			<h2>About me</h2>
			<div>
				<p>{info.about}</p>
				<p>{info.growth}</p>
				<a href="/about">Education and background →</a>
				<a class="ml-6" id="skills" href="/skills">Technical skills →</a>
				{#if info.github}<a class="ml-6" href={info.github}>GitHub ↗</a>{/if}
			</div>
		</section>
	{/snippet}
	{#snippet contactSection()}
		<Contact {pageData} />
	{/snippet}
	{#if design}
		{@const native = {
			intro: introSection,
			work: workSection,
			projects: projectsSection,
			experience: experienceSection,
			about: aboutSection,
			contact: contactSection
		}}
		{#each sectionsFor(design, profile ? 'home-profile' : 'home') as block (block.id)}
			{#snippet content()}
				{#if sectionRegistry[block.type]?.native && native[block.type]}
					{@render native[block.type]()}
				{:else}
					<ReusableSection
						{block}
						topics={design.topics}
						{pageData}
						anchor={block.id === 'exploring' ? 'ai' : undefined}
					/>
				{/if}
			{/snippet}
			<PortfolioBlockFrame {block} canvas={Boolean(canvas?.active)}>
				{@render content()}
			</PortfolioBlockFrame>
		{/each}
	{/if}
	{#if !page.url.searchParams.has('studioCanvas')}
		<PortfolioSequence kind="closing" />
	{/if}
</div>

<style>
	.portfolio {
		--ink: hsl(var(--foreground));
		--quiet: hsl(var(--muted-foreground));
		--line: hsl(var(--border));
		--blue: var(--portfolio-accent, #075fc3);
	}
	:global(.dark) .portfolio {
		--blue: var(--portfolio-accent, #80bbff);
	}
	.opening,
	.split {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: clamp(2rem, 5vw, 5rem);
		align-items: center;
	}
	.opening {
		padding: clamp(3rem, 6vw, 6rem) 0;
	}
	.location,
	.muted,
	.role {
		font-size: 0.93rem;
		color: var(--quiet);
	}
	.location {
		margin-bottom: 1.15rem;
	}
	h1 {
		font-size: clamp(2.7rem, 4.6vw, 3.85rem);
		font-weight: 650;
		letter-spacing: -0.045em;
		line-height: 1.02;
	}
	h1 span {
		color: var(--blue);
	}
	.lead {
		font-size: clamp(1.1rem, 1.5vw, 1.27rem);
		line-height: 1.55;
		max-width: 43ch;
		letter-spacing: -0.015em;
		margin: 1.65rem 0 1rem;
	}
	.role {
		font-weight: 600;
	}
	nav,
	.heading,
	.choices {
		display: flex;
		align-items: center;
		gap: 1.4rem;
		flex-wrap: wrap;
	}
	nav {
		margin-top: 2rem;
	}
	a {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		font-weight: 600;
		font-size: 0.95rem;
	}
	a:hover {
		color: var(--blue);
		text-decoration: underline;
		text-underline-offset: 4px;
	}
	.action {
		padding: 0.8rem 1.15rem;
		background: var(--ink);
		color: hsl(var(--background));
		border-radius: 0.35rem;
	}
	.action:hover {
		background: var(--blue);
		color: hsl(var(--background));
		text-decoration: none;
	}
	.showcase,
	.identity,
	.split > * {
		min-width: 0;
	}
	.choices {
		gap: clamp(0.8rem, 2vw, 1.5rem);
		border-bottom: 1px solid var(--line);
		margin-bottom: 1rem;
	}
	button {
		font-size: 0.89rem;
		min-height: 44px;
		color: var(--quiet);
		border-bottom: 2px solid transparent;
	}
	button[aria-pressed='true'] {
		font-weight: 650;
		border-color: var(--blue);
		color: var(--ink);
	}
	.visual {
		display: grid;
		place-items: center;
		aspect-ratio: 16/9;
		overflow: hidden;
		background: #e1eaf6;
		padding: 5% 6% 0;
	}
	.visual img {
		display: block;
		width: 100%;
		height: 100%;
		min-height: 0;
		object-fit: cover;
		object-position: top;
		box-shadow: 0 5px 20px #12345626;
	}
	.caption {
		padding-top: 1.1rem;
		min-height: 8.4rem;
	}
	.caption a {
		font-size: 1.1rem;
		line-height: 1.35;
		letter-spacing: -0.02em;
	}
	.caption p {
		color: var(--quiet);
		margin-top: 0.5rem;
		font-size: 0.95rem;
		line-height: 1.55;
	}
	section {
		scroll-margin-top: 4rem;
		padding: 3.5rem 0;
		border-top: 1px solid var(--line);
	}
	.split {
		grid-template-columns: 2fr 3fr;
		align-items: start;
	}
	h2 {
		font-size: clamp(1.65rem, 3.2vw, 2.3rem);
		letter-spacing: -0.045em;
		line-height: 1.14;
		margin-bottom: 0.75rem;
	}
	h3 {
		font-size: 1.32rem;
		line-height: 1.35;
		letter-spacing: -0.025em;
	}
	.split p:not(.muted) {
		line-height: 1.75;
		margin: 0.75rem 0 1rem;
	}
	.split a,
	.heading a {
		color: var(--blue);
	}
	.heading {
		justify-content: space-between;
		gap: 0.5rem;
		margin-bottom: 1.3rem;
	}
	article + article {
		margin-top: 2rem;
	}
	.profile .opening {
		grid-template-columns: 1fr;
	}
	.profile .identity {
		display: grid;
		grid-template-columns: 1.2fr 1fr;
		column-gap: 3rem;
	}
	.profile .location {
		grid-column: 1/-1;
	}
	.profile h1 {
		grid-row: 2/5;
	}
	.profile .lead {
		margin-top: 0;
	}
	.profile .showcase {
		display: grid;
		grid-template-columns: 1.2fr 1fr;
		column-gap: 3rem;
	}
	.profile .choices {
		grid-column: 1/-1;
	}
	.profile .caption a {
		font-size: 1.7rem;
	}
	@media (max-width: 850px) {
		.opening,
		.split,
		.profile .identity,
		.profile .showcase {
			grid-template-columns: 1fr;
			gap: 1.4rem;
		}
		.profile h1 {
			grid-row: auto;
		}
		.profile .identity {
			gap: 0.75rem;
		}
		.profile .showcase {
			gap: 0;
		}
		.profile .caption a {
			font-size: 1.1rem;
		}
		.opening {
			padding: 2.4rem 0;
		}
		.choices {
			gap: 0.9rem;
		}
		.choices button {
			font-size: 0.81rem;
		}
		section {
			padding: 2.4rem 0;
		}
		h1 {
			font-size: clamp(2.2rem, 10.5vw, 4.5rem);
		}
		.caption {
			min-height: 0;
		}
		.lead {
			margin-top: 1.15rem;
		}
		nav {
			margin-top: 1.4rem;
		}
	}
</style>
