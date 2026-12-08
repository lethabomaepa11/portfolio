<script>
	import PortfolioRouteLayers from '$lib/components/portfolio/PortfolioRouteLayers.svelte';
	import { onMount } from 'svelte';
	import LiveJourney from '$lib/journey/LiveJourney.svelte';
	import StoryIllustration from '$lib/journey/StoryIllustration.svelte';
	import { storyVariant } from '$lib/journey/variant.js';
	import { storyEnding } from '$lib/journey/growth.js';
	import {
		ArrowUpRight,
		BriefcaseBusiness,
		Code2,
		GraduationCap,
		Users,
		Shuffle
	} from 'lucide-svelte';

	let { layerRoute, pageData, home = false } = $props();
	let list = $state(null);
	let variant = $state('3d');
	let motion = $state(false);
	let hasLiveFrame = $state(false);
	let active = $state(0);
	let progress = $state(0);
	let seen = $state(new Set());
	const highlights = $derived(pageData?.careerHighlights ?? []);
	const count = $derived(highlights.length);
	const scenes = [
		{
			key: 'loopy',
			file: 'loopy.webp',
			label: 'Coding on my phone',
			details: 'PHP · MySQL · JavaScript'
		},
		{
			key: 'university',
			file: 'university.webp',
			label: 'Learning at NWU',
			details: 'Campus projects · Self-study'
		},
		{
			key: 'music-player',
			file: 'music-player.webp',
			label: 'Building a music player',
			details: 'HTML · CSS · JavaScript'
		},
		{
			key: 'frontend-apis',
			file: 'frontend-apis.webp',
			label: 'From interfaces to APIs',
			details: 'React · Svelte · REST'
		},
		{
			key: 'student',
			file: 'student.webp',
			label: 'Building for the campus community',
			details: 'GKSS · Dev Unity'
		},
		{
			key: 'hackathons',
			file: 'hackathons.webp',
			label: 'Building at hackathons',
			details: 'Kasikhaya · AgroConnectSA'
		},
		{
			key: 'mentoring',
			file: 'mentoring.webp',
			label: 'Returning as a mentor',
			details: 'Geekulcha · 2026'
		},
		{
			key: 'backend',
			file: 'backend.webp',
			label: 'Learning backend engineering',
			details: 'C# · Java · Spring Boot'
		},
		{
			key: 'degree',
			file: 'degree.webp',
			label: 'Graduating from NWU',
			details: 'BSc Information Technology'
		},
		{
			key: 'graduate',
			file: 'graduate.webp',
			label: 'Working as a graduate engineer',
			details: 'C# · ABP · Enterprise software'
		},
		{ ...storyEnding, file: 'next.webp' }
	];
	const chapterProgress = $derived(Math.min(1, Math.max(0, progress * count - active)));
	const scene = $derived.by(() => {
		const chapter = active >= count ? 'next' : highlights[active]?.id;
		const key = chapter === 'hackathons' && chapterProgress > 0.55 ? 'mentoring' : chapter;
		return scenes.findIndex((frame) => frame.key === key);
	});
	const visibleScene = $derived(scene < 0 ? 0 : scene);

	const chapterNumber = (index) => String(index + 1).padStart(2, '0');
	const iconFor = (category) =>
		category === 'Employment'
			? BriefcaseBusiness
			: category === 'Education'
				? GraduationCap
				: /Open.source/i.test(category ?? '')
					? Code2
					: Users;

	onMount(() => {
		variant = storyVariant(crypto.getRandomValues(new Uint8Array(1))[0]);
		if (!list || !('IntersectionObserver' in window)) return;
		const media = window.matchMedia('(prefers-reduced-motion: reduce)');
		const entries = [...list.querySelectorAll('[data-journey-row]')];
		if (!entries.length) return;
		let tick = 0;
		let observer;
		const measure = () => {
			tick = 0;
			const point = window.innerHeight * 0.52;
			const tops = entries.map((entry) => entry.getBoundingClientRect().top);
			const reached = tops.findLastIndex((top) => top <= point);
			active = Math.max(0, reached);
			if (reached < 0) progress = 0;
			else if (reached === tops.length - 1) progress = 1;
			else {
				const segment = Math.max(1, tops[reached + 1] - tops[reached]);
				progress = (reached + (point - tops[reached]) / segment) / (tops.length - 1);
			}
		};
		const requestMeasure = () => {
			if (!tick) tick = requestAnimationFrame(measure);
		};
		const preference = () => {
			motion = !media.matches;
			observer?.disconnect();
			if (!motion) {
				cancelAnimationFrame(tick);
				tick = 0;
			}
			observer = new IntersectionObserver(
				(changes) => {
					const next = new Set(seen);
					for (const change of changes) {
						if (change.isIntersecting) next.add(change.target.getAttribute('data-journey-row'));
					}
					seen = next;
					requestMeasure();
				},
				{ rootMargin: '0px 0px -10% 0px' }
			);
			for (const entry of entries) observer.observe(entry);
			requestMeasure();
		};
		media.addEventListener('change', preference);
		window.addEventListener('scroll', requestMeasure, { passive: true });
		window.addEventListener('resize', requestMeasure);
		preference();
		return () => {
			media.removeEventListener('change', preference);
			window.removeEventListener('scroll', requestMeasure);
			window.removeEventListener('resize', requestMeasure);
			observer?.disconnect();
			cancelAnimationFrame(tick);
		};
	});
</script>

<section
	data-part="experience-journey"
	id="experience"
	class="journey"
	class:home
	class:motion
	aria-labelledby="journey-title"
>
	<PortfolioRouteLayers route={layerRoute} parts={{ timeline }}>
		<header data-part="experience-journey-heading" class="journey-heading">
			<p data-part="experience-eyebrow" class="eyebrow">
				<span data-part="experience-span"></span> Career journey
			</p>
			<h2 data-part="experience-h2" id="journey-title">
				{home ? 'My story so far' : 'Experience and education'}
			</h2>
			<p data-part="experience-lede" class="lede">
				{home
					? 'From writing my first websites on a phone in high school to building enterprise software as a graduate engineer.'
					: 'From campus projects and community leadership to contributing as a software engineer.'}
			</p>
		</header>
	</PortfolioRouteLayers>

	{#snippet timeline()}
		{#if count}
			<div data-part="experience-journey-body" class="journey-body">
				<figure data-part="experience-motif" class="motif">
					<div
						data-part="experience-illustrated-stage"
						class="illustrated-stage"
						data-journey-scene={scenes[visibleScene].key}
						data-story-style={variant}
					>
						{#if variant === 'illustrated'}
							<StoryIllustration frame={scenes[visibleScene]} {progress} enabled={motion} />
						{:else}
							<LiveJourney
								frame={scenes[visibleScene]}
								{progress}
								enabled={motion}
								bind:hasFrame={hasLiveFrame}
							/>
							{#if !hasLiveFrame}
								<div data-part="experience-stage-art" class="stage-art" aria-hidden="true">
									{#each scenes as frame, i (frame.file)}
										<img
											data-part="experience-stage-frame"
											class="stage-frame"
											class:visible={i === visibleScene}
											src={'/journey/rendered/' + frame.file}
											alt=""
											width="560"
											height="490"
											loading="lazy"
											decoding="async"
										/>
									{/each}
								</div>
							{/if}
						{/if}
						<button
							data-part="experience-artwork-switch"
							class="artwork-switch"
							type="button"
							aria-label="Switch story artwork"
							title="Switch story artwork"
							onclick={() => (variant = variant === '3d' ? 'illustrated' : '3d')}
							><Shuffle size={14} /></button
						>
					</div>
					<figcaption data-part="experience-stage-meta" class="stage-meta">
						<div data-part="experience-chapter-count" class="chapter-count" aria-hidden="true">
							<span data-part="experience-span-2">CHAPTER</span>
							<strong data-part="experience-strong"
								>{active >= count ? 'NEXT' : chapterNumber(active)}</strong
							>
							{#if active < count}<span data-part="experience-chapter-total" class="chapter-total"
									>/ {String(count).padStart(2, '0')}</span
								>{/if}
						</div>
						<div data-part="experience-stage-label" class="stage-label" aria-hidden="true">
							{scenes[visibleScene].label}
						</div>
						{#key visibleScene}
							<span data-part="experience-stage-detail" class="stage-detail" aria-hidden="true"
								>{scenes[visibleScene].details}</span
							>
						{/key}
					</figcaption>
				</figure>

				<ol data-part="experience-journey-list" class="journey-list" bind:this={list}>
					{#each highlights as experience, index (experience.id)}
						{@const Icon = iconFor(experience.category)}
						<li
							data-part="experience-journey-row"
							data-record={experience.id}
							class="journey-row"
							class:reached={motion && index <= active}
							class:current={motion && index === active}
							class:seen={seen.has(experience.id)}
							data-journey-row={experience.id}
							style:--rail-step={Math.max(0, Math.min(1, progress * count - index))}
						>
							<span data-part="experience-rail-segment" class="rail-segment" aria-hidden="true"
								><span data-part="experience-span-3"></span></span
							>
							<span data-part="experience-waypoint" class="waypoint" aria-hidden="true"
								><Icon size={16} strokeWidth={1.8} /></span
							>
							<article data-part="experience-article">
								<div data-part="experience-journey-meta" class="journey-meta">
									<span data-part="experience-index" class="index" aria-hidden="true"
										>{chapterNumber(index)}</span
									>
									{#if experience.dates}<span data-part="experience-dates" class="dates"
											>{experience.dates}</span
										>{/if}
									{#if experience.category}<span data-part="experience-category" class="category"
											>{experience.category}</span
										>{/if}
								</div>
								<h3 data-part="experience-h3">{experience.title}</h3>
								{#if experience.organization}<p data-part="experience-org" class="org">
										{experience.organization}
									</p>{/if}
								{#if experience.description}<p
										data-part="experience-description"
										class="description"
									>
										{experience.description}
									</p>{/if}
								{#if experience.proof}<p data-part="experience-proof" class="proof">
										{experience.proof}
									</p>{/if}
								{#if experience.links?.length}
									<ul data-part="experience-journey-links" class="journey-links">
										{#each experience.links as link, i (i)}
											<li data-part="experience-li">
												<a data-part="experience-a" href={link.url}
													>{link.label}<ArrowUpRight size={14} aria-hidden="true" /></a
												>
											</li>
										{/each}
									</ul>
								{/if}
							</article>
						</li>
					{/each}
					<li
						data-part="experience-ending"
						data-journey-row="next"
						class="journey-row story-ending"
						class:current={motion && active === count}
					>
						<div data-part="experience-ending-marker" class="waypoint" aria-hidden="true">
							<ArrowUpRight size={18} />
						</div>
						<article data-part="experience-ending-copy">
							<p data-part="experience-ending-eyebrow" class="eyebrow">The next chapter</p>
							<h3 data-part="experience-ending-title">Still curious. Ready for more.</h3>
							<p data-part="experience-ending-description" class="description">
								{storyEnding.details}
							</p>
							<a data-part="experience-ending-link" href="/contact"
								>Let’s build what comes next <ArrowUpRight size={14} /></a
							>
						</article>
					</li>
				</ol>
			</div>
		{/if}
	{/snippet}
</section>

<style>
	.artwork-switch {
		position: absolute;
		z-index: 3;
		right: 0.45rem;
		top: 0.45rem;
		display: grid;
		place-items: center;
		width: 2rem;
		height: 2rem;
		border: 1px solid hsl(var(--border));
		border-radius: 50%;
		background: hsl(var(--background));
		color: hsl(var(--foreground));
	}
	.artwork-switch:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 3px;
	}
	.story-ending {
		padding-top: 2.5rem;
	}
	.story-ending h3 {
		font-size: clamp(1.3rem, 3vw, 1.9rem);
	}
	.story-ending a {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		margin-top: 1rem;
		color: var(--accent);
	}
	.journey {
		--accent: var(--portfolio-accent, hsl(var(--primary)));
		--ink: hsl(var(--foreground));
		--muted: hsl(var(--muted-foreground));
		--line: hsl(var(--border));
		--surface: hsl(var(--background));
		border-top: 1px solid var(--line);
		padding-block: clamp(3rem, 6vw, 5.8rem);
		scroll-margin-top: 4.5rem;
	}
	.journey:not(.home) {
		margin-top: 1.5rem;
	}
	.journey-heading {
		margin-bottom: clamp(2rem, 5vw, 4.25rem);
	}
	.eyebrow {
		display: flex;
		align-items: center;
		gap: 0.65rem;
		color: var(--accent);
		font-size: 0.73rem;
		font-weight: 720;
		letter-spacing: 0.16em;
		text-transform: uppercase;
	}
	.eyebrow span {
		width: 1.5rem;
		height: 1px;
		background: currentColor;
	}
	h2 {
		margin: 0.65rem 0 0.7rem;
		font-size: clamp(2.2rem, 5.6vw, 4.5rem);
		font-weight: 680;
		line-height: 1;
		letter-spacing: -0.036em;
		text-wrap: balance;
	}
	.lede {
		max-width: 54ch;
		font-size: clamp(1rem, 1.5vw, 1.17rem);
		color: var(--muted);
		line-height: 1.55;
		text-wrap: pretty;
	}
	.journey-body {
		display: grid;
		grid-template-columns: minmax(9rem, 0.55fr) minmax(0, 1fr);
		gap: clamp(1.7rem, 6vw, 6rem);
		align-items: start;
	}
	.motif {
		position: sticky;
		top: 7rem;
		max-width: 24rem;
		color: var(--accent);
	}
	.illustrated-stage {
		aspect-ratio: 8 / 7;
		position: relative;
		isolation: isolate;
		overflow: hidden;
		background: hsl(var(--muted) / 0.35);
		border-radius: 1rem;
	}
	.stage-art {
		position: absolute;
		inset: 1%;
	}
	.stage-frame {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: center;
		opacity: 0;
		transform: scale(1.025);
	}
	.stage-frame.visible {
		opacity: 1;
		transform: scale(1);
	}
	.stage-meta {
		display: grid;
		justify-items: center;
		gap: 0.36rem;
		margin-top: 0.65rem;
	}
	.stage-label {
		color: var(--muted);
		font-size: 0.7rem;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		text-align: center;
	}
	.stage-detail {
		color: var(--accent);
		font-size: 0.66rem;
		font-weight: 650;
		text-align: center;
	}

	.chapter-count {
		display: none;
		align-items: baseline;
		justify-content: center;
		gap: 0.45rem;
		color: var(--muted);
		font-variant-numeric: tabular-nums;
		font-size: 0.68rem;
		letter-spacing: 0.12em;
	}
	.chapter-count strong {
		color: var(--accent);
		font-size: 1.35rem;
		line-height: 1;
	}
	.journey-list {
		--marker-size: 2.45rem;
		padding: 0;
		margin: 0;
		list-style: none;
	}
	.journey-row {
		position: relative;
		display: grid;
		grid-template-columns: var(--marker-size) minmax(0, 1fr);
		gap: clamp(0.9rem, 2.6vw, 1.9rem);
		padding-bottom: clamp(2.7rem, 5.5vw, 5.1rem);
	}
	.journey-row:last-child {
		padding-bottom: 0;
	}
	.rail-segment {
		position: absolute;
		top: calc(var(--marker-size) / 2);
		left: calc(var(--marker-size) / 2 - 0.5px);
		width: 1px;
		height: 100%;
		background: var(--line);
	}
	.rail-segment > span {
		display: block;
		width: 100%;
		height: 100%;
		background: var(--accent);
		opacity: 0.45;
	}
	.waypoint {
		position: relative;
		display: grid;
		place-items: center;
		width: var(--marker-size);
		height: var(--marker-size);
		border: 1px solid color-mix(in srgb, var(--accent) 28%, var(--line));
		border-radius: 50%;
		color: var(--accent);
		background: var(--surface);
	}
	.journey-meta {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		column-gap: 0.6rem;
		row-gap: 0.25rem;
		min-height: calc(var(--marker-size) * 0.7);
		padding-top: 0.2rem;
		font-size: 0.73rem;
		line-height: 1.5;
	}
	.index {
		color: var(--accent);
		font-variant-numeric: tabular-nums;
		font-weight: 650;
		padding-right: 0.4rem;
	}
	.dates {
		color: var(--ink);
		font-weight: 690;
	}
	.category {
		color: var(--muted);
	}
	.category::before {
		content: ' / ';
		padding-right: 0.28rem;
	}
	h3 {
		margin: 0.15rem 0 0;
		color: var(--ink);
		font-size: clamp(1.4rem, 3vw, 2.01rem);
		font-weight: 675;
		line-height: 1.16;
		letter-spacing: -0.035em;
		text-wrap: balance;
	}
	.org {
		margin-top: 0.4rem;
		color: var(--accent);
		font-size: 0.88rem;
		font-weight: 590;
	}
	.description,
	.proof {
		max-width: 64ch;
		font-size: clamp(0.95rem, 1.5vw, 1.02rem);
		line-height: 1.62;
		overflow-wrap: anywhere;
	}
	.description {
		margin-top: 0.8rem;
		color: var(--muted);
	}
	.proof {
		margin-top: 0.65rem;
		padding-left: 0.75rem;
		border-left: 1px solid color-mix(in srgb, var(--accent) 42%, var(--line));
		color: var(--ink);
	}
	.journey-links {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem 1rem;
		padding: 0;
		margin-top: 0.85rem;
		list-style: none;
	}
	.journey-links a {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		color: var(--accent);
		font-size: 0.88rem;
		text-underline-offset: 0.18rem;
	}
	.journey-links a:hover,
	.journey-links a:focus-visible {
		text-decoration: underline;
	}
	@media (prefers-reduced-motion: no-preference) {
		.motion .chapter-count {
			display: flex;
		}
		.motion .stage-frame {
			transition:
				opacity 0.42s ease,
				transform 0.54s cubic-bezier(0.2, 0.75, 0.25, 1);
		}

		.motion .stage-detail {
			animation: enter-stage 0.48s ease-out both;
		}
		.motion .rail-segment > span {
			opacity: 1;
			transform: scaleY(var(--rail-step));
			transform-origin: top;
			transition: transform 0.12s linear;
		}
		.motion .waypoint {
			transition:
				background-color 0.24s ease,
				border-color 0.24s ease,
				box-shadow 0.28s ease;
		}
		.motion .reached .waypoint {
			border-color: color-mix(in srgb, var(--accent) 66%, var(--line));
		}
		.motion .current .waypoint {
			background: color-mix(in srgb, var(--accent) 12%, var(--surface));
			box-shadow: 0 0 0 0.28rem color-mix(in srgb, var(--accent) 12%, transparent);
		}
		.motion .seen article {
			animation: chapter-arrive 0.58s cubic-bezier(0.2, 0.75, 0.25, 1) both;
		}
	}
	@keyframes chapter-arrive {
		from {
			transform: translateY(0.55rem);
			opacity: 0.78;
		}
		to {
			transform: none;
			opacity: 1;
		}
	}
	@media (max-width: 650px) {
		.journey-heading {
			margin-bottom: 1.6rem;
		}
		.journey-body {
			grid-template-columns: minmax(0, 1fr);
			gap: 1.5rem;
		}
		.motif {
			position: sticky;
			top: 4.1rem;
			z-index: 2;
			display: flex;
			align-items: center;
			gap: 0.7rem;
			max-width: none;
			min-height: 7rem;
			margin: 0;
			background: hsl(var(--background));
			border-bottom: 1px solid var(--line);
		}
		.illustrated-stage {
			width: 8.5rem;
			flex: none;
		}
		.stage-meta {
			justify-items: start;
			margin-top: 0;
		}
		.stage-label,
		.stage-detail {
			text-align: left;
		}

		.journey-list {
			--marker-size: 2rem;
		}
	}
	@keyframes enter-stage {
		from {
			opacity: 0;
			translate: -0.45rem 0.15rem;
		}
		to {
			opacity: 1;
			translate: 0 0;
		}
	}
</style>
