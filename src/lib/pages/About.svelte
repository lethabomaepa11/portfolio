<script>
	import PortfolioRouteLayers from '$lib/components/portfolio/PortfolioRouteLayers.svelte';
	let { layerRoute, pageData } = $props();
	const info = $derived(pageData.info);
</script>

<section data-part="about-mx-auto" class="mx-auto max-w-3xl py-16">
	<PortfolioRouteLayers route={layerRoute} parts={{ education, career, links }}>
		<p data-part="about-eyebrow" class="eyebrow">{info.location}</p>
		<h1 data-part="about-mt-3" class="mt-3 text-4xl font-semibold">About {info.name}</h1>
		<p data-part="about-my-6" class="my-6 text-xl">{info.headline}</p>
		<p data-part="about-leading-8" class="leading-8">{info.about}</p>
	</PortfolioRouteLayers>

	{#snippet education()}
		<h2 data-part="about-mt-10" class="mt-10 text-2xl">{info.degree}</h2>
		<p data-part="about-mt-2" class="mt-2 text-muted-foreground">{info.university} · Vanderbijlpark campus</p>
		<p data-part="about-mt-4" class="mt-4 leading-8">{info.education}</p>
	{/snippet}

	{#snippet career()}
		<h2 data-part="about-mt-10-2" class="mt-10 text-2xl">From university to enterprise software</h2>
		<p data-part="about-mt-4-2" class="mt-4 leading-8">{info.growth}</p>
	{/snippet}

	{#snippet links()}
		<nav data-part="about-mt-8" class="mt-8 flex flex-wrap gap-6 text-primary" aria-label="Background">
			<a data-part="about-a" href="/experience">Experience →</a><a data-part="about-a-2" href="/work/boxfusion">My work at Boxfusion →</a
			>{#if info.resume}<a data-part="about-a-3" href={info.resume}>View CV</a>{/if}
		</nav>
	{/snippet}
</section>
