<script>
	import SeatedHeadingFigure from '$lib/components/portfolio/SeatedHeadingFigure.svelte';
	import { projectGroups } from '$lib/project-groups.js';
	import PortfolioRouteLayers from '$lib/components/portfolio/PortfolioRouteLayers.svelte';
	import Button from '$lib/components/ui/button/button.svelte';
	import CaseStudyCard from '$lib/components/portfolio/CaseStudyCard.svelte';
	import Seo from '$lib/custom_components/SEO.svelte';
	import { trackRecruiterAction } from '$lib/recruiter-tools.js';
	import { Github } from 'lucide-svelte';
	import { fade } from 'svelte/transition';

	let { data } = $props();
	const projects = $derived(data?.projects ?? []);
	const github = $derived(data?.info?.github ?? '');
	let query = $state('');
	let category = $state('');
	const types = $derived([...new Set(projects.map((p) => p.type).filter(Boolean))]);
	const matches = $derived(
		projects.filter(
			(p) =>
				(!category || category === p.type) &&
				[p.title, p.summary, ...(p.stack ?? [])]
					.join(' ')
					.toLowerCase()
					.includes(query.trim().toLowerCase())
		)
	);
	export const snapshot = {
		capture: () => ({ query, category }),
		restore: (value) => {
			query = value.query;
			category = value.category;
		}
	};
</script>

<Seo
	title="Software Engineering Case Studies"
	desc="My student portal, personal projects and experiments in application development."
/>

<section
	data-part="projects-section-wrap"
	class="section-wrap py-10 md:py-16"
	in:fade={{ duration: 220 }}
>
	<PortfolioRouteLayers route={'projects'} parts={{ filters, results }}>
		<header data-part="projects-case-study-index-header" class="case-study-index-header">
			<div data-part="projects-div" class="projects-title">
				<h1 data-part="projects-h1">Projects</h1>
				<SeatedHeadingFigure />
			</div>
			{#if github}
				<Button
					href={github}
					target="_blank"
					rel="noreferrer"
					variant="outline"
					onclick={() => trackRecruiterAction('open_github_profile', { source: 'projects_page' })}
				>
					<Github size={16} /> GitHub profile
				</Button>
			{/if}
		</header>
	</PortfolioRouteLayers>

	{#snippet filters()}
		{#if projects.length}
			<div data-part="projects-mt-8" class="project-filters mt-8 flex flex-wrap items-center gap-3">
				<input
					data-part="projects-min-w-0"
					type="search"
					class="min-w-0 flex-1 rounded-lg border bg-background p-3"
					placeholder="Search projects or technologies"
					aria-label="Search projects or technologies"
					bind:value={query}
				/>
				<select
					data-part="projects-max-w-full"
					class="max-w-full rounded-lg border bg-background p-3"
					aria-label="Project type"
					bind:value={category}
					><option value="">All types</option>{#each types as type (type)}<option value={type}
							>{type}</option
						>{/each}</select
				>
				{#if query || category}<button
						data-part="projects-p-2"
						class="p-2 text-primary"
						onclick={() => {
							query = '';
							category = '';
						}}>Clear filters</button
					>{/if}
			</div>
			<p data-part="projects-mt-4" role="status" class="mt-4 text-sm text-muted-foreground">
				{matches.length
					? matches.length + ' of ' + projects.length + ' projects'
					: 'No matches. Try a different technology or clear the filters.'}
			</p>
		{/if}
	{/snippet}

	{#snippet results()}
		{#if projects.length}
			{#if !matches.length}<p
					data-part="projects-no-results"
					role="status"
					class="mt-8 text-muted-foreground"
				>
					No projects match your search. Try another term or clear the filters.
				</p>{/if}
			{#each projectGroups(matches) as group (group.key)}
				{#if group.items.length}<section data-part="projects-mt-10" class="mt-10">
						<h2 data-part="projects-mb-4" class="mb-4 text-2xl font-semibold">
							{group.title}
						</h2>
						{#each group.items as project (project.slug)}<CaseStudyCard {project} />{/each}
					</section>{/if}{/each}
		{:else}
			<p data-part="projects-mt-10-2" class="mt-10 text-sm text-muted-foreground">
				Case studies are temporarily unavailable.
			</p>
		{/if}
	{/snippet}
</section>

<style>
	.projects-title {
		display: flex;
		align-items: baseline;
		gap: 0.85rem;
	}
	@media (max-width: 650px) {
		.project-filters {
			display: grid;
			grid-template-columns: minmax(0, 1fr);
		}
		.project-filters input,
		.project-filters select {
			width: 100%;
		}
	}
</style>
