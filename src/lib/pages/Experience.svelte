<script>
	import { BriefcaseBusiness, Medal, Users } from 'lucide-svelte';
	import { fade } from 'svelte/transition';

	let { pageData, home = false } = $props();
	const highlights = $derived(pageData?.careerHighlights ?? []);
	const iconFor = (category) =>
		category === 'Employment'
			? BriefcaseBusiness
			: category === 'Student leadership'
				? Users
				: Medal;
</script>

<section
	id="experience"
	class="section-wrap border-t border-white/10 py-10 md:py-12"
	in:fade={{ duration: 220 }}
>
	<div class="panel">
		<p class="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Experience</p>
		<h2 class="mt-2 text-2xl font-bold md:text-3xl">
			{home ? 'My story so far' : 'Experience and education'}
		</h2>

		<p class="mt-3 max-w-2xl text-sm text-muted-foreground">
			{home
				? 'From building for my campus community to improving enterprise software as a graduate engineer.'
				: 'My graduate programme, campus leadership and education.'}
		</p>

		<ol class="career-timeline mt-7">
			{#each highlights as experience, index (experience.id)}
				{@const Icon = iconFor(experience.category)}
				<li class="career-timeline__item" style={`--timeline-index:${index}`}>
					<div class="career-timeline__marker">
						<Icon class="h-4 w-4" />
					</div>
					<article class="item-card career-card">
						<div class="flex flex-wrap items-center justify-between gap-2">
							<p class="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
								{experience.dates}
							</p>
							<span class="proof-pill">{experience.category}</span>
						</div>
						<h3 class="mt-3 text-lg font-semibold">{experience.title}</h3>
						<p class="mt-0.5 text-sm font-medium text-foreground/70">{experience.organization}</p>
						<p class="mt-3 text-sm leading-relaxed text-muted-foreground">
							{experience.description}
						</p>
						{#if experience.proof}
							<p class="mt-3 border-l-2 border-primary/50 pl-3 text-sm text-foreground/80">
								{experience.proof}
							</p>
						{/if}
						{#if experience.links?.length}
							<ul class="mt-3 flex flex-wrap gap-4 text-sm">
								{#each experience.links as link (link.url)}
									<li><a class="underline" href={link.url}>{link.label}</a></li>
								{/each}
							</ul>
						{/if}
					</article>
				</li>
			{/each}
		</ol>
	</div>
</section>
