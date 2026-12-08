<script>
	import PortfolioRouteLayers from '$lib/components/portfolio/PortfolioRouteLayers.svelte';
	import { Braces, CloudCog, Code2, Database, MonitorSmartphone, Workflow } from 'lucide-svelte';
	import { fade } from 'svelte/transition';

	let { layerRoute, pageData } = $props();
	const groups = $derived(pageData?.skillGroups ?? []);
	const icons = [Braces, Code2, MonitorSmartphone, Database, CloudCog, Workflow];
</script>

<section data-part="skills-section-wrap"
	id="skills"
	class="section-wrap border-t border-border/70 py-12 md:py-16"
	in:fade={{ duration: 220 }}
>
	<PortfolioRouteLayers route={layerRoute} parts={{ capabilities }}>
		<div data-part="skills-section-heading" class="section-heading">
			<div data-part="skills-div">
				<p data-part="skills-eyebrow" class="eyebrow">Technical capabilities</p>
				<h1 data-part="skills-h2">Skills and learning</h1>
				<p data-part="skills-p">My day-to-day engineering work, personal projects and what I’m learning.</p>
			</div>
		</div>
	</PortfolioRouteLayers>

	{#snippet capabilities()}
		<div data-part="skills-skill-group-grid" class="skill-group-grid mt-8">
			{#each groups as group, index (group.name)}
				{@const Icon = icons[index % icons.length]}
				<article data-part="skills-skill-group-card" class="skill-group-card">
					<div data-part="skills-skill-group-card--heading" class="skill-group-card__heading">
						<div data-part="skills-lab-card--icon" class="lab-card__icon"><Icon size={19} /></div>
						<div data-part="skills-div-2">
							<h3 data-part="skills-h3">{group.name}</h3>
							<p data-part="skills-p-2">{group.description}</p>
						</div>
					</div>
					<ul data-part="skills-skill-group-card--items" class="skill-group-card__items">
						{#each group.items as item (item)}
							<li data-part="skills-li">{item}</li>
						{/each}
					</ul>
				</article>
			{/each}
		</div>
	{/snippet}
</section>
