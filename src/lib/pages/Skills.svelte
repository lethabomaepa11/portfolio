<script>
	import PortfolioRouteLayers from '$lib/components/portfolio/PortfolioRouteLayers.svelte';
	import { Braces, CloudCog, Code2, Database, MonitorSmartphone, Workflow } from 'lucide-svelte';
	import { fade } from 'svelte/transition';

	let { layerRoute, pageData } = $props();
	const groups = $derived(pageData?.skillGroups ?? []);
	const icons = [Braces, Code2, MonitorSmartphone, Database, CloudCog, Workflow];
</script>

<section
	id="skills"
	class="section-wrap border-t border-border/70 py-12 md:py-16"
	in:fade={{ duration: 220 }}
>
	<PortfolioRouteLayers route={layerRoute} parts={{ capabilities }}>
		<div class="section-heading">
			<div>
				<p class="eyebrow">Technical capabilities</p>
				<h2>Skills and learning</h2>
				<p>My day-to-day engineering work, personal projects and what I’m learning.</p>
			</div>
		</div>
	</PortfolioRouteLayers>

	{#snippet capabilities()}
		<div class="skill-group-grid mt-8">
			{#each groups as group, index (group.name)}
				{@const Icon = icons[index % icons.length]}
				<article class="skill-group-card">
					<div class="skill-group-card__heading">
						<div class="lab-card__icon"><Icon size={19} /></div>
						<div>
							<h3>{group.name}</h3>
							<p>{group.description}</p>
						</div>
					</div>
					<ul class="skill-group-card__items">
						{#each group.items as item (item)}
							<li>{item}</li>
						{/each}
					</ul>
				</article>
			{/each}
		</div>
	{/snippet}
</section>
