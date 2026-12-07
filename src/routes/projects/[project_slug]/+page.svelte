<script>
	import PortfolioRouteLayers from '$lib/components/portfolio/PortfolioRouteLayers.svelte';
	import CaseStudyDetail from '$lib/components/portfolio/CaseStudyDetail.svelte';
	import Seo from '$lib/custom_components/SEO.svelte';

	let { data } = $props();
	const project = $derived(data.project);
	const studies = $derived(data.data?.caseStudies ?? []);
	const index = $derived(studies.findIndex((item) => item.slug === project.slug));
	const words = $derived(
		[
			project.summary,
			project.problem,
			project.solution,
			...(project.contributions ?? []),
			...(project.decisions ?? []),
			...(project.features ?? [])
		]
			.join(' ')
			.trim()
			.split(/\s+/).length
	);
</script>

<Seo
	title={`${project.title} Case Study`}
	desc={project.summary}
	img={project.image ?? undefined}
	type="article"
/>

<section data-part="projects-project-slug-section-wrap" class="section-wrap py-10 md:py-16">
	<PortfolioRouteLayers route={'project-detail'} parts={{ links }}>
		<p data-part="projects-project-slug-mb-4" class="mb-4 text-sm text-muted-foreground">{Math.max(1, Math.ceil(words / 220))} min read</p>
		<CaseStudyDetail study={project} />
	</PortfolioRouteLayers>

	{#snippet links()}
		<nav data-part="projects-project-slug-mt-8"
			aria-label="More case studies"
			class="mt-8 flex justify-between gap-6 border-t pt-6 text-sm font-semibold"
		>
			{#if index > 0}<a data-part="projects-project-slug-a" href={'/projects/' + studies[index - 1].slug}
					>← Previous<br />{studies[index - 1].title}</a
				>{/if}
			{#if index >= 0 && studies[index + 1]}<a data-part="projects-project-slug-ml-auto"
					class="ml-auto text-right"
					href={'/projects/' + studies[index + 1].slug}>Next →<br />{studies[index + 1].title}</a
				>{/if}
		</nav>
	{/snippet}
</section>
