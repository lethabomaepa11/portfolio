<script>
	import { getContext } from 'svelte';
	import { canvasContext } from '$lib/portfolio-canvas.js';
	import { sectionChildren, sectionsFor } from '$lib/portfolio-builder.js';
	import PortfolioBlockFrame from '$lib/components/portfolio/PortfolioBlockFrame.svelte';
	import ReusableSection from '$lib/components/portfolio/ReusableSection.svelte';
	let { route, parts, children } = $props();
	const context = getContext(canvasContext);
	const blocks = $derived(sectionsFor(context?.design, route));
</script>

{#if route}
	{#each sectionChildren(blocks) as block (block.id)}
		<PortfolioBlockFrame {block} canvas={Boolean(context?.active)}>
			{#if block.type === 'page-content'}
				{@render children()}
			{:else if block.type === 'route-section'}
				{@render parts[block.id]?.()}
			{:else}
				<ReusableSection {block} {blocks} canvas={Boolean(context?.active)} topics={context?.design?.topics} pageData={context?.portfolio} />
			{/if}
		</PortfolioBlockFrame>
	{/each}
{:else}
	{@render children()}
	{#each Object.values(parts) as section, index (index)}
		{@render section()}
	{/each}
{/if}
