<script>
	import { resolve } from '$app/paths';
	import Button from '$lib/components/ui/button/button.svelte';
	import {
		ArrowLeft,
		CheckCircle2,
		ExternalLink,
		Github,
		Lightbulb,
		LockKeyhole,
		Wrench
	} from 'lucide-svelte';

	let { study, backHref = '/projects', backLabel = 'All case studies' } = $props();
</script>

<article data-part="casestudydetail-case-study-detail" class="case-study-detail">
	<header data-part="casestudydetail-case-study-detail--header" class="case-study-detail__header">
		<a data-part="casestudydetail-case-study-back" href={resolve(backHref)} class="case-study-back"
			><ArrowLeft size={15} /> {backLabel}</a
		>
		<div data-part="casestudydetail-mt-8" class="mt-8 flex flex-wrap items-center gap-2">
			<span data-part="casestudydetail-proof-pill" class="proof-pill">{study.type}</span>
			<span data-part="casestudydetail-case-study-card--status" class="case-study-card__status"
				>{study.status}</span
			>
		</div>
		<h1 data-part="casestudydetail-h1">{study.title}</h1>
		<p data-part="casestudydetail-case-study-detail--summary" class="case-study-detail__summary">
			{study.summary}
		</p>

		{#if study.role || study.organization || study.dates}
			<dl data-part="casestudydetail-case-study-detail--meta" class="case-study-detail__meta">
				{#if study.role}
					<div data-part="casestudydetail-div">
						<dt data-part="casestudydetail-dt">Role</dt>
						<dd data-part="casestudydetail-dd">{study.role}</dd>
					</div>
				{/if}
				{#if study.organization}
					<div data-part="casestudydetail-div-2">
						<dt data-part="casestudydetail-dt-2">Organisation</dt>
						<dd data-part="casestudydetail-dd-2">{study.organization}</dd>
					</div>
				{/if}
				{#if study.dates}
					<div data-part="casestudydetail-div-3">
						<dt data-part="casestudydetail-dt-3">Period</dt>
						<dd data-part="casestudydetail-dd-3">{study.dates}</dd>
					</div>
				{/if}
			</dl>
		{/if}

		{#if study.visibilityNote}
			<div data-part="casestudydetail-confidentiality-note" class="confidentiality-note">
				<LockKeyhole size={18} />
				<div data-part="casestudydetail-div-4">
					<strong data-part="casestudydetail-strong">Confidentiality note</strong>
					<p data-part="casestudydetail-p">{study.visibilityNote}</p>
				</div>
			</div>
		{/if}
	</header>

	{#if study.image}
		<div data-part="casestudydetail-case-study-detail--media" class="case-study-detail__media">
			<img
				data-part="casestudydetail-img"
				src={study.image}
				alt={study.imageAlt ?? `${study.title} project preview`}
				decoding="async"
			/>
		</div>
	{/if}

	{#if study.imageCaption}<p data-part="casestudydetail-image-caption" class="media-caption">
			{study.imageCaption}
		</p>{/if}
	{#if study.videos?.length}
		<section data-part="casestudydetail-videos" class="project-videos" aria-label="Project videos">
			<h2 data-part="casestudydetail-videos-heading">See the workflow</h2>
			<div data-part="casestudydetail-videos-grid" class="video-grid">
				{#each study.videos as video (video.src)}
					<figure data-part="casestudydetail-video-figure">
						<video
							data-part="casestudydetail-video"
							src={video.src}
							poster={video.poster}
							controls
							playsinline
							muted
							preload="none"
							aria-label={video.title}
						>
							<p data-part="casestudydetail-video-fallback">
								<a data-part="casestudydetail-video-download" href={video.src}
									>Watch {video.title}</a
								>
							</p>
						</video>
						<figcaption data-part="casestudydetail-video-caption">
							<h3 data-part="casestudydetail-video-title">{video.title}</h3>
							<p data-part="casestudydetail-video-description">{video.description}</p>
						</figcaption>
					</figure>
				{/each}
			</div>
		</section>
	{/if}
	<div data-part="casestudydetail-case-study-detail--overview" class="case-study-detail__overview">
		{#if study.problem}<section data-part="casestudydetail-section">
				<p data-part="casestudydetail-case-study-kicker" class="case-study-kicker">The problem</p>
				<h2 data-part="casestudydetail-h2">What needed to be solved</h2>
				<p data-part="casestudydetail-p-2">{study.problem}</p>
			</section>{/if}
		{#if study.solution}<section data-part="casestudydetail-section-2">
				<p data-part="casestudydetail-case-study-kicker-2" class="case-study-kicker">
					Project notes
				</p>
				<h2 data-part="casestudydetail-h2-2">How it works</h2>
				<p data-part="casestudydetail-p-3">{study.solution}</p>
			</section>{/if}
	</div>

	<div data-part="casestudydetail-case-study-detail--grid" class="case-study-detail__grid">
		{#if study.contributions?.length}<section
				data-part="casestudydetail-case-study-detail--section"
				class="case-study-detail__section"
			>
				<div
					data-part="casestudydetail-case-study-detail--section-heading"
					class="case-study-detail__section-heading"
				>
					<Wrench size={18} />
					<h2 data-part="casestudydetail-h2-3">My contribution</h2>
				</div>
				<ul data-part="casestudydetail-ul">
					{#each study.contributions ?? [] as contribution (contribution)}
						<li data-part="casestudydetail-li">
							<CheckCircle2 size={15} />
							<span data-part="casestudydetail-span">{contribution}</span>
						</li>
					{/each}
				</ul>
			</section>{/if}
		{#if study.decisions?.length}<section
				data-part="casestudydetail-case-study-detail--section-2"
				class="case-study-detail__section"
			>
				<div
					data-part="casestudydetail-case-study-detail--section-heading-2"
					class="case-study-detail__section-heading"
				>
					<Lightbulb size={18} />
					<h2 data-part="casestudydetail-h2-4">Engineering decisions</h2>
				</div>
				<ul data-part="casestudydetail-ul-2">
					{#each study.decisions ?? [] as decision (decision)}
						<li data-part="casestudydetail-li-2">
							<CheckCircle2 size={15} /> <span data-part="casestudydetail-span-2">{decision}</span>
						</li>
					{/each}
				</ul>
			</section>{/if}
	</div>

	<div
		data-part="casestudydetail-case-study-detail--footer-grid"
		class="case-study-detail__footer-grid"
	>
		{#if study.features?.length}<section data-part="casestudydetail-section-3">
				<h2 data-part="casestudydetail-h2-5">Key capabilities</h2>
				<ul data-part="casestudydetail-case-study-tag-list" class="case-study-tag-list">
					{#each study.features ?? [] as feature (feature)}<li data-part="casestudydetail-li-3">
							{feature}
						</li>{/each}
				</ul>
			</section>{/if}
		{#if study.stack?.length}<section data-part="casestudydetail-section-4">
				<h2 data-part="casestudydetail-h2-6">Technical stack</h2>
				<ul data-part="casestudydetail-case-study-tag-list-2" class="case-study-tag-list">
					{#each study.stack ?? [] as technology (technology)}<li data-part="casestudydetail-li-4">
							{technology}
						</li>{/each}
				</ul>
			</section>{/if}
	</div>

	{#if study.githubUrl || study.demoUrl}
		<footer
			data-part="casestudydetail-case-study-detail--actions"
			class="case-study-detail__actions"
		>
			{#if study.githubUrl}
				<Button href={study.githubUrl} target="_blank" rel="noreferrer"
					><Github size={16} /> View source</Button
				>
			{/if}
			{#if study.docsUrl}<Button
					href={study.docsUrl}
					target="_blank"
					rel="noreferrer"
					variant="outline">Documentation ↗</Button
				>{/if}
			{#if study.demoUrl}
				<Button href={study.demoUrl} target="_blank" rel="noreferrer" variant="outline">
					<ExternalLink size={16} /> Visit site
				</Button>
			{/if}
		</footer>
	{/if}
</article>

<style>
	.media-caption {
		margin-top: 0.75rem;
		color: hsl(var(--muted-foreground));
		font-size: 0.875rem;
	}
	.project-videos {
		margin-top: 2.5rem;
	}
	.project-videos h2 {
		font-size: 1.5rem;
		font-weight: 600;
		margin-bottom: 1rem;
	}
	.video-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1.5rem;
	}
	figure {
		min-width: 0;
		margin: 0;
	}
	video {
		display: block;
		width: 100%;
		max-height: 34rem;
		aspect-ratio: 9/16;
		object-fit: contain;
		background: #101915;
		border-radius: 1rem;
	}
	figcaption {
		margin-top: 0.8rem;
	}
	h3 {
		font-weight: 600;
	}
	figcaption p {
		margin-top: 0.4rem;
		font-size: 0.875rem;
		line-height: 1.6;
		color: hsl(var(--muted-foreground));
	}
	@media (max-width: 640px) {
		.video-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
