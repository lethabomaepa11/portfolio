<script>
	import ReusableSection from './ReusableSection.svelte';
	import PortfolioBlockFrame from './PortfolioBlockFrame.svelte';
	import CaseStudyCard from './CaseStudyCard.svelte';
	import { resolve } from '$app/paths';
	import { sectionBody, sectionChildren, sectionItems } from '$lib/portfolio-builder.js';
	let { block, topics = [], anchor, pageData, blocks = [], canvas = false, ...attrs } = $props();
	const items = $derived(sectionItems(block, pageData));
</script>

{#if block.type === 'group'}
	<section data-part="builder-group" data-record={block.id} class="builder-group" data-layout={block.layout} aria-label={block.heading}>
		<h2 data-part="builder-group-title">{block.heading}</h2>
		<div data-part="builder-group-grid" class="builder-group-grid">
			{#each sectionChildren(blocks, block.id) as child (child.id)}
				<PortfolioBlockFrame block={child} {canvas}>
					<ReusableSection block={child} {topics} {pageData} />
				</PortfolioBlockFrame>
			{:else}
				{#if canvas}<span data-part="builder-group-empty">Drop a component here</span>{/if}
			{/each}
		</div>
	</section>
{:else if block.type === 'action'}
	<div data-part="builder-action-container" data-record={block.id} class="builder-action-container" {...attrs}>
		<a data-part="builder-action-link" class="builder-action" data-variant={block.variant} href={block.destination}>
			{block.heading}
		</a>
	</div>
{:else}
<section data-part="reusablesection-reusable-section" data-record={block.type === 'text' ? block.id : undefined} id={anchor} class="reusable-section" aria-label={block.heading} {...attrs}>
	<h2 data-part="reusablesection-h2">{block.heading}</h2>
	{#if block.type === 'exploring'}
		<div data-part="reusablesection-div">
			{#each topics as topic, index (index)}
				<details data-part="reusablesection-details">
					<summary data-part="reusablesection-summary">{topic.title}</summary>
					<p data-part="reusablesection-p">{topic.detail}</p>
				</details>
			{:else}
				<p data-part="reusablesection-p-2">No topics yet.</p>
			{/each}
		</div>
	{:else if block.type === 'text'}
		<p data-part="reusablesection-p-3">{sectionBody(block, pageData)}</p>
	{:else if block.type === 'project-list' || block.type === 'work-list'}
		<div data-part="reusablesection-div-2">
			{#each items as item (item.slug)}
				{#if block.type === 'project-list'}
					<CaseStudyCard project={item} compact />
				{:else}
					<article data-part="reusablesection-work-card" data-record={item.slug} class="work-card">
						<h3 data-part="reusablesection-h3"><a data-part="reusablesection-a" href={resolve('/work/[slug]', { slug: item.slug })}>{item.title}</a></h3>
						<p data-part="reusablesection-p-4">{item.summary}</p>
					</article>
				{/if}
			{:else}
				<p data-part="reusablesection-p-5">No published items to display.</p>
			{/each}
		</div>
	{/if}
</section>
{/if}

<style>
	.builder-group { padding: 1.25rem 0; }
	.builder-group-grid { display:grid; gap:1rem; min-width:0; }
	.builder-group[data-layout='columns'] .builder-group-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }
	.builder-group-grid span { border:1px dashed currentColor; border-radius:.5rem; padding:.9rem; }
	@media (max-width:640px) { .builder-group[data-layout='columns'] .builder-group-grid { grid-template-columns:minmax(0,1fr); } }
	.builder-action-container { padding-block: 1rem; }
	.builder-action { display: inline-flex; align-items: center; padding: .65rem 1rem; border: 1px solid currentColor; border-radius: .6rem; font-weight: 650; color: var(--portfolio-accent, currentColor); }
	.builder-action[data-variant='primary'] { background: var(--portfolio-accent); color: hsl(var(--background)); }
	.builder-action[data-variant='link'] { border-color: transparent; padding-inline: 0; text-decoration: underline; }
	.builder-action:hover { text-decoration: underline; }
	.builder-action:focus-visible { outline: 2px solid var(--portfolio-accent); outline-offset: 4px; }
	.reusable-section {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		gap: clamp(1.15rem, 5vw, 5rem);
		padding: 3.5rem 0;
		border-top: 1px solid hsl(var(--border));
		scroll-margin-top: 4rem;
	}
	h2 {
		font-size: clamp(1.5rem, 3vw, 2rem);
		font-weight: 690;
		letter-spacing: -0.035em;
	}
	p {
		white-space: pre-line;
		overflow-wrap: anywhere;
		line-height: 1.65;
	}
	details + details {
		border-top: 1px solid hsl(var(--border));
	}
	summary {
		cursor: pointer;
		padding-block: 0.8rem;
		color: var(--portfolio-accent, currentColor);
	}
	details p {
		padding: 0 0 0.9rem;
	}
	.work-card {
		padding-block: 0.8rem;
		border-top: 1px solid hsl(var(--border));
	}
	.work-card h3 a {
		color: var(--portfolio-accent, currentColor);
	}
	@media (max-width: 850px) {
		.reusable-section {
			grid-template-columns: minmax(0, 1fr);
			padding-block: 2.4rem;
		}
	}
</style>
