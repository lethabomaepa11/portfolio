<script>
	import PortfolioRouteLayers from '$lib/components/portfolio/PortfolioRouteLayers.svelte';
	let { layerRoute, pageData } = $props();
	import { fade } from 'svelte/transition';
</script>

<section data-part="services-section-wrap"
	id="services"
	class="section-wrap border-t border-white/10 py-10 md:py-12"
	in:fade={{ duration: 220 }}
>
	<div data-part="services-panel" class="panel">
		<PortfolioRouteLayers route={layerRoute} parts={{ practices }}>
			<p data-part="services-text-xs" class="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
				Engineering practice
			</p>
			<h2 data-part="services-mt-2" class="mt-2 text-2xl font-bold md:text-3xl">How I work with a team</h2>
			<p data-part="services-mt-3" class="mt-3 max-w-2xl text-sm text-muted-foreground">
				My contributions at different stages of a software project.
			</p>
		</PortfolioRouteLayers>

		{#snippet practices()}
			<div data-part="services-mt-6" class="mt-6 grid gap-3 md:grid-cols-2">
				{#each pageData.services as service (service.title)}
					<div data-part="services-item-card" class="item-card">
						<div data-part="services-div" class="flex items-center gap-2">
							<h3 data-part="services-font-semibold" class="font-semibold">{service.title}</h3>
						</div>
						<p data-part="services-mt-2-2" class="mt-2 text-sm text-muted-foreground">{service.text}</p>
					</div>
				{/each}
			</div>
		{/snippet}

	</div>
</section>
