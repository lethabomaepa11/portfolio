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

<article class="case-study-detail">
	<header class="case-study-detail__header">
		<a href={resolve(backHref)} class="case-study-back"><ArrowLeft size={15} /> {backLabel}</a>
		<div class="mt-8 flex flex-wrap items-center gap-2">
			<span class="proof-pill">{study.type}</span>
			<span class="case-study-card__status">{study.status}</span>
		</div>
		<h1>{study.title}</h1>
		<p class="case-study-detail__summary">{study.summary}</p>

		{#if study.role || study.organization || study.dates}
			<dl class="case-study-detail__meta">
				{#if study.role}
					<div>
						<dt>Role</dt>
						<dd>{study.role}</dd>
					</div>
				{/if}
				{#if study.organization}
					<div>
						<dt>Organisation</dt>
						<dd>{study.organization}</dd>
					</div>
				{/if}
				{#if study.dates}
					<div>
						<dt>Period</dt>
						<dd>{study.dates}</dd>
					</div>
				{/if}
			</dl>
		{/if}

		{#if study.visibilityNote}
			<div class="confidentiality-note">
				<LockKeyhole size={18} />
				<div>
					<strong>Confidentiality note</strong>
					<p>{study.visibilityNote}</p>
				</div>
			</div>
		{/if}
	</header>

	{#if study.image}
		<div class="case-study-detail__media">
			<img src={study.image} alt={`${study.title} project preview`} decoding="async" />
		</div>
	{/if}

	<div class="case-study-detail__overview">
		{#if study.problem}<section>
				<p class="case-study-kicker">The problem</p>
				<h2>What needed to be solved</h2>
				<p>{study.problem}</p>
			</section>{/if}
		{#if study.solution}<section>
				<p class="case-study-kicker">Project notes</p>
				<h2>How it works</h2>
				<p>{study.solution}</p>
			</section>{/if}
	</div>

	<div class="case-study-detail__grid">
		{#if study.contributions?.length}<section class="case-study-detail__section">
				<div class="case-study-detail__section-heading">
					<Wrench size={18} />
					<h2>My contribution</h2>
				</div>
				<ul>
					{#each study.contributions ?? [] as contribution (contribution)}
						<li><CheckCircle2 size={15} /> <span>{contribution}</span></li>
					{/each}
				</ul>
			</section>{/if}
		{#if study.decisions?.length}<section class="case-study-detail__section">
				<div class="case-study-detail__section-heading">
					<Lightbulb size={18} />
					<h2>Engineering decisions</h2>
				</div>
				<ul>
					{#each study.decisions ?? [] as decision (decision)}
						<li><CheckCircle2 size={15} /> <span>{decision}</span></li>
					{/each}
				</ul>
			</section>{/if}
	</div>

	<div class="case-study-detail__footer-grid">
		{#if study.features?.length}<section>
				<h2>Key capabilities</h2>
				<ul class="case-study-tag-list">
					{#each study.features ?? [] as feature (feature)}<li>{feature}</li>{/each}
				</ul>
			</section>{/if}
		{#if study.stack?.length}<section>
				<h2>Technical stack</h2>
				<ul class="case-study-tag-list">
					{#each study.stack ?? [] as technology (technology)}<li>{technology}</li>{/each}
				</ul>
			</section>{/if}
	</div>

	{#if study.githubUrl || study.demoUrl}
		<footer class="case-study-detail__actions">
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
