<script>
	import PortfolioRouteLayers from '$lib/components/portfolio/PortfolioRouteLayers.svelte';
	import Seo from '$lib/custom_components/SEO.svelte';
	let { data } = $props();
	const study = $derived(data.study);
</script>

<Seo title={study.title} desc={study.summary} type="article" />
<article class="mx-auto max-w-2xl py-16">
	<PortfolioRouteLayers route={'work-detail'} parts={{ contributions, links }}>
		<a href="/#professional-work" class="underline">← Back to portfolio</a>
		<p class="mt-12 text-muted-foreground">
			{[study.role, study.organization, study.dates].filter(Boolean).join(' / ')}
		</p>
		<h1 class="my-6 text-4xl font-semibold">{study.title}</h1>
		<p class="text-xl leading-relaxed">{study.summary}</p>
	</PortfolioRouteLayers>

	{#snippet contributions()}
		<div class="mt-12">
			{#each study.contributions as contribution, index (index)}
				<section class="border-t py-7">
					<h2 class="text-xl font-semibold">{contribution.title}</h2>
					<p class="mt-3 leading-7 text-muted-foreground">{contribution.detail}</p>
				</section>
			{/each}
		</div>
	{/snippet}

	{#snippet links()}
		<nav aria-label="More work" class="mt-6 flex flex-wrap gap-6 font-semibold">
			<a href="/projects">Explore independent projects →</a><a href="/contact">Contact me →</a>
		</nav>
	{/snippet}
</article>
