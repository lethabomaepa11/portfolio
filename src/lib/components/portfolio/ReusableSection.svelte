<script>
	import CaseStudyCard from './CaseStudyCard.svelte';
	import { resolve } from '$app/paths';
	import { sectionBody, sectionItems } from '$lib/portfolio-builder.js';
	let { block, topics = [], anchor, pageData, ...attrs } = $props();
	const items = $derived(sectionItems(block, pageData));
</script>

<section id={anchor} class="reusable-section" aria-label={block.heading} {...attrs}>
	<h2>{block.heading}</h2>
	{#if block.type === 'exploring'}
		<div>
			{#each topics as topic, index (index)}
				<details>
					<summary>{topic.title}</summary>
					<p>{topic.detail}</p>
				</details>
			{:else}
				<p>No topics yet.</p>
			{/each}
		</div>
	{:else if block.type === 'text'}
		<p>{sectionBody(block, pageData)}</p>
	{:else if block.type === 'project-list' || block.type === 'work-list'}
		<div>
			{#each items as item (item.slug)}
				{#if block.type === 'project-list'}
					<CaseStudyCard project={item} compact />
				{:else}
					<article class="work-card">
						<h3><a href={resolve('/work/[slug]', { slug: item.slug })}>{item.title}</a></h3>
						<p>{item.summary}</p>
					</article>
				{/if}
			{:else}
				<p>No published items to display.</p>
			{/each}
		</div>
	{/if}
</section>

<style>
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
