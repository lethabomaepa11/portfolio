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
		<a data-part="casestudydetail-case-study-back" href={resolve(backHref)} class="case-study-back"><ArrowLeft size={15} /> {backLabel}</a>
		<div data-part="casestudydetail-mt-8" class="mt-8 flex flex-wrap items-center gap-2">
			<span data-part="casestudydetail-proof-pill" class="proof-pill">{study.type}</span>
			<span data-part="casestudydetail-case-study-card--status" class="case-study-card__status">{study.status}</span>
		</div>
		<h1 data-part="casestudydetail-h1">{study.title}</h1>
		<p data-part="casestudydetail-case-study-detail--summary" class="case-study-detail__summary">{study.summary}</p>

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
			<img data-part="casestudydetail-img" src={study.image} alt={`${study.title} project preview`} decoding="async" />
		</div>
	{/if}

	<div data-part="casestudydetail-case-study-detail--overview" class="case-study-detail__overview">
		{#if study.problem}<section data-part="casestudydetail-section">
				<p data-part="casestudydetail-case-study-kicker" class="case-study-kicker">The problem</p>
				<h2 data-part="casestudydetail-h2">What needed to be solved</h2>
				<p data-part="casestudydetail-p-2">{study.problem}</p>
			</section>{/if}
		{#if study.solution}<section data-part="casestudydetail-section-2">
				<p data-part="casestudydetail-case-study-kicker-2" class="case-study-kicker">Project notes</p>
				<h2 data-part="casestudydetail-h2-2">How it works</h2>
				<p data-part="casestudydetail-p-3">{study.solution}</p>
			</section>{/if}
	</div>

	<div data-part="casestudydetail-case-study-detail--grid" class="case-study-detail__grid">
		{#if study.contributions?.length}<section data-part="casestudydetail-case-study-detail--section" class="case-study-detail__section">
				<div data-part="casestudydetail-case-study-detail--section-heading" class="case-study-detail__section-heading">
					<Wrench size={18} />
					<h2 data-part="casestudydetail-h2-3">My contribution</h2>
				</div>
				<ul data-part="casestudydetail-ul">
					{#each study.contributions ?? [] as contribution (contribution)}
						<li data-part="casestudydetail-li"><CheckCircle2 size={15} /> <span data-part="casestudydetail-span">{contribution}</span></li>
					{/each}
				</ul>
			</section>{/if}
		{#if study.decisions?.length}<section data-part="casestudydetail-case-study-detail--section-2" class="case-study-detail__section">
				<div data-part="casestudydetail-case-study-detail--section-heading-2" class="case-study-detail__section-heading">
					<Lightbulb size={18} />
					<h2 data-part="casestudydetail-h2-4">Engineering decisions</h2>
				</div>
				<ul data-part="casestudydetail-ul-2">
					{#each study.decisions ?? [] as decision (decision)}
						<li data-part="casestudydetail-li-2"><CheckCircle2 size={15} /> <span data-part="casestudydetail-span-2">{decision}</span></li>
					{/each}
				</ul>
			</section>{/if}
	</div>

	<div data-part="casestudydetail-case-study-detail--footer-grid" class="case-study-detail__footer-grid">
		{#if study.features?.length}<section data-part="casestudydetail-section-3">
				<h2 data-part="casestudydetail-h2-5">Key capabilities</h2>
				<ul data-part="casestudydetail-case-study-tag-list" class="case-study-tag-list">
					{#each study.features ?? [] as feature (feature)}<li data-part="casestudydetail-li-3">{feature}</li>{/each}
				</ul>
			</section>{/if}
		{#if study.stack?.length}<section data-part="casestudydetail-section-4">
				<h2 data-part="casestudydetail-h2-6">Technical stack</h2>
				<ul data-part="casestudydetail-case-study-tag-list-2" class="case-study-tag-list">
					{#each study.stack ?? [] as technology (technology)}<li data-part="casestudydetail-li-4">{technology}</li>{/each}
				</ul>
			</section>{/if}
	</div>

	{#if study.githubUrl || study.demoUrl}
		<footer data-part="casestudydetail-case-study-detail--actions" class="case-study-detail__actions">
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
