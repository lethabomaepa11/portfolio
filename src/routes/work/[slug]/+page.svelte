<script>
	import PortfolioRouteLayers from '$lib/components/portfolio/PortfolioRouteLayers.svelte';
	import Seo from '$lib/custom_components/SEO.svelte';
	let { data } = $props();
	const study = $derived(data.study);
</script>

<Seo title={study.title} desc={study.summary} type="article" />
<article data-part="work-slug-mx-auto" class="mx-auto max-w-2xl py-16">
	<PortfolioRouteLayers route={'work-detail'} parts={{ contributions, links }}>
		<a data-part="work-slug-underline" href="/#professional-work" class="underline">← Back to portfolio</a>
		<p data-part="work-slug-mt-12" class="mt-12 text-muted-foreground">
			{[study.role, study.organization, study.dates].filter(Boolean).join(' / ')}
		</p>
		<h1 data-part="work-slug-my-6" class="my-6 text-4xl font-semibold">{study.title}</h1>
		<p data-part="work-slug-text-xl" class="text-xl leading-relaxed">{study.summary}</p>
	</PortfolioRouteLayers>

	{#snippet contributions()}
		<div data-part="work-slug-mt-12-2" class="mt-12">
			{#each study.contributions as contribution, index (index)}
				<section data-part="work-slug-border-t" class="border-t py-7">
					<h2 data-part="work-slug-text-xl-2" class="text-xl font-semibold">{contribution.title}</h2>
					<p data-part="work-slug-mt-3" class="mt-3 leading-7 text-muted-foreground">{contribution.detail}</p>
				</section>
			{/each}
		</div>
	{/snippet}

	{#snippet links()}
		<nav data-part="work-slug-mt-6" aria-label="More work" class="mt-6 flex flex-wrap gap-6 font-semibold">
			<a data-part="work-slug-a" href="/projects">Explore independent projects →</a><a data-part="work-slug-a-2" href="/contact">Contact me →</a>
		</nav>
	{/snippet}
</article>
