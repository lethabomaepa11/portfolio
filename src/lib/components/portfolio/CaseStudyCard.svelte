<script>
	import { resolve } from '$app/paths';
	let { project, compact = false } = $props();
</script>

<article data-part="casestudycard-article" data-record={project.slug}>
	<a data-part="casestudycard-entry" class="entry" href={resolve(`/projects/${project.slug}`)}>
		<div data-part="casestudycard-div">
			<h3 data-part="casestudycard-h3">{project.title}</h3>
			<small data-part="casestudycard-small">{project.type} · {project.status}</small>
		</div>
		<p data-part="casestudycard-p">{project.summary}</p>
		{#if !compact && project.image}<img data-part="casestudycard-img"
				loading="lazy"
				src={project.image}
				alt={project.title + ' project preview'}
			/>{:else}<span data-part="casestudycard-span" aria-hidden="true">↗</span>{/if}
	</a>
	{#if !compact}
		<footer data-part="casestudycard-footer">
			<small data-part="casestudycard-small-2">{project.stack?.slice(0, 5).join(' · ')}</small>
			{#if project.demoUrl}<a data-part="casestudycard-a" href={project.demoUrl}>Visit site ↗</a>{/if}
			{#if project.githubUrl}<a data-part="casestudycard-a-2" href={project.githubUrl}>Source ↗</a>{/if}
		</footer>
	{/if}
</article>

<style>
	article {
		border-top: 1px solid hsl(var(--border));
	}
	.entry {
		display: grid;
		grid-template-columns: 34% 1fr auto;
		gap: 2rem;
		padding: 1.8rem 0;
		align-items: start;
	}
	h3 {
		font-size: clamp(1.35rem, 2.4vw, 1.9rem);
		font-weight: 550;
		letter-spacing: -0.04em;
		line-height: 1.2;
	}
	small,
	p {
		color: hsl(var(--muted-foreground));
	}
	small {
		display: block;
		margin-top: 0.4rem;
		font-size: 0.85rem;
	}
	p {
		line-height: 1.65;
		max-width: 54ch;
		overflow-wrap: anywhere;
	}
	span {
		font-size: 1.5rem;
		line-height: 1.2;
	}
	.entry:hover h3,
	footer a:hover {
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	img {
		width: 9rem;
		aspect-ratio: 16/10;
		object-fit: cover;
		object-position: top;
	}
	footer {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem;
		align-items: baseline;
		font-size: 0.9rem;
		margin: -1rem 0 1.75rem;
	}
	footer small {
		margin-right: auto;
	}
	@media (max-width: 700px) {
		.entry {
			grid-template-columns: 1fr auto;
			gap: 0.8rem;
			padding: 1.4rem 0;
		}
		.entry p,
		img {
			grid-column: 1/-1;
		}
		span {
			grid-column: 2;
			grid-row: 1;
		}
		img {
			width: 100%;
		}
		footer {
			margin-top: 0;
		}
	}
</style>
