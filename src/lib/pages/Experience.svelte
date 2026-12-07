<script>
	import { onMount } from 'svelte';
	import { ArrowUpRight, BriefcaseBusiness, Code2, GraduationCap, Users } from 'lucide-svelte';

	let { pageData, home = false } = $props();
	let list = $state(null);
	let motion = $state(false);
	let active = $state(0);
	let progress = $state(0);
	let seen = $state(new Set());
	const highlights = $derived(pageData?.careerHighlights ?? []);
	const count = $derived(highlights.length);
	const stage = $derived(count > 1 ? active / (count - 1) : 1);
	const scenes = [
		{
			key: 'loopy',
			file: 'laying.svg',
			label: 'Coding on my phone',
			details: 'PHP · MySQL · JavaScript'
		},
		{
			key: 'university',
			file: 'learn.svg',
			label: 'Learning at NWU',
			details: 'Campus projects · Self-study'
		},
		{
			key: 'music-player',
			file: 'music.svg',
			label: 'Building a music player',
			details: 'HTML · CSS · JavaScript'
		},
		{
			key: 'frontend-apis',
			file: 'web.svg',
			label: 'From interfaces to APIs',
			details: 'React · Svelte · REST'
		},
		{
			key: 'student',
			file: 'team.svg',
			label: 'Building for the campus community',
			details: 'GKSS · Dev Unity'
		},
		{
			key: 'hackathons',
			file: 'hack.svg',
			label: 'Building at hackathons',
			details: 'Kasikhaya · AgroConnectSA'
		},
		{
			key: 'mentoring',
			file: 'mentor.svg',
			label: 'Returning as a mentor',
			details: 'Geekulcha · 2026'
		},
		{
			key: 'backend',
			file: 'backend.svg',
			label: 'Learning backend engineering',
			details: 'C# · Java · Spring Boot'
		},
		{
			key: 'degree',
			file: 'degree.svg',
			label: 'Graduating from NWU',
			details: 'BSc Information Technology'
		},
		{
			key: 'graduate',
			file: 'engineer.svg',
			label: 'Working as a graduate engineer',
			details: 'C# · ABP · Enterprise software'
		}
	];
	const chapterProgress = $derived(Math.min(1, Math.max(0, progress * (count - 1) - active)));
	const scene = $derived.by(() => {
		const chapter = highlights[active]?.id;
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
			if (!tick && motion) tick = requestAnimationFrame(measure);
		};
		const preference = () => {
			motion = !media.matches;
			observer?.disconnect();
			if (!motion) {
				cancelAnimationFrame(tick);
				tick = 0;
				return;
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

<section id="experience" class="journey" class:home class:motion aria-labelledby="journey-title">
	<header class="journey-heading">
		<p class="eyebrow"><span></span> Career journey</p>
		<h2 id="journey-title">{home ? 'My story so far' : 'Experience and education'}</h2>
		<p class="lede">
			{home
				? 'From writing my first websites on a phone in high school to building enterprise software as a graduate engineer.'
				: 'From campus projects and community leadership to contributing as a software engineer.'}
		</p>
	</header>

	{#if count}
		<div class="journey-body">
			<figure class="motif" style:--stage={stage}>
				<div
					class="illustrated-stage"
					aria-hidden="true"
					data-journey-scene={scenes[visibleScene].key}
				>
					<div class="stage-orbit"></div>
					<div class="stage-ground"></div>
					<div class="stage-art">
						{#each scenes as frame, i (frame.file)}
							<img
								class="stage-frame"
								class:visible={i === visibleScene}
								src={'/journey/' + frame.file}
								alt=""
								width="280"
								height="240"
								loading="lazy"
								decoding="async"
							/>
						{/each}
					</div>
				</div>
				<figcaption class="stage-meta">
					<div class="chapter-count" aria-hidden="true">
						<span>CHAPTER</span>
						<strong>{chapterNumber(active)}</strong>
						<span class="chapter-total">/ {String(count).padStart(2, '0')}</span>
					</div>
					<div class="stage-label" aria-hidden="true">{scenes[visibleScene].label}</div>
					{#key visibleScene}
						<span class="stage-detail" aria-hidden="true">{scenes[visibleScene].details}</span>
					{/key}
					<small class="stage-credit">
						<a href="https://www.opendoodles.com/about">Open Doodles</a> ·
						<a href="https://undraw.co/license">unDraw</a>
					</small>
				</figcaption>
			</figure>

			<ol class="journey-list" bind:this={list}>
				{#each highlights as experience, index (experience.id)}
					{@const Icon = iconFor(experience.category)}
					<li
						class="journey-row"
						class:reached={motion && index <= active}
						class:current={motion && index === active}
						class:seen={seen.has(experience.id)}
						data-journey-row={experience.id}
						style:--rail-step={index === count - 1
							? 0
							: Math.max(0, Math.min(1, progress * (count - 1) - index))}
					>
						{#if index !== count - 1}<span class="rail-segment" aria-hidden="true"
								><span></span></span
							>{/if}
						<span class="waypoint" aria-hidden="true"><Icon size={16} strokeWidth={1.8} /></span>
						<article>
							<div class="journey-meta">
								<span class="index" aria-hidden="true">{chapterNumber(index)}</span>
								{#if experience.dates}<span class="dates">{experience.dates}</span>{/if}
								{#if experience.category}<span class="category">{experience.category}</span>{/if}
							</div>
							<h3>{experience.title}</h3>
							{#if experience.organization}<p class="org">{experience.organization}</p>{/if}
							{#if experience.description}<p class="description">{experience.description}</p>{/if}
							{#if experience.proof}<p class="proof">{experience.proof}</p>{/if}
							{#if experience.links?.length}
								<ul class="journey-links">
									{#each experience.links as link, i (i)}
										<li>
											<a href={link.url}
												>{link.label}<ArrowUpRight size={14} aria-hidden="true" /></a
											>
										</li>
									{/each}
								</ul>
							{/if}
						</article>
					</li>
				{/each}
			</ol>
		</div>
	{/if}
</section>

<style>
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
		letter-spacing: -0.055em;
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
		grid-template-columns: minmax(8rem, 0.37fr) minmax(0, 1fr);
		gap: clamp(1.7rem, 6vw, 6rem);
		align-items: start;
	}
	.motif {
		position: sticky;
		top: 7rem;
		max-width: 14rem;
		color: var(--accent);
	}
	.illustrated-stage {
		aspect-ratio: 1.05;
		display: grid;
		place-items: center;
		isolation: isolate;
		position: relative;
		border-radius: 50%;
		overflow: hidden;
		background: radial-gradient(circle at 50% 42%, #ffffff, #efeff4);
	}
	.stage-orbit {
		position: absolute;
		inset: 10%;
		border-radius: 50%;
		border: 1px dashed color-mix(in srgb, #566175 33%, transparent);
		background: radial-gradient(
			ellipse at 50% 56%,
			color-mix(in srgb, var(--accent) 12%, transparent),
			transparent 68%
		);
	}
	.stage-ground {
		position: absolute;
		bottom: 15%;
		left: 21%;
		right: 21%;
		height: 1px;
		background: color-mix(in srgb, #40526a 28%, transparent);
	}
	.stage-art {
		position: absolute;
		inset: 8% 5% 15%;
		transform-origin: 50% 90%;
	}
	.stage-frame {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: contain;
		object-position: center bottom;
		opacity: 0;
		transform: translateX(-0.32rem) translateY(0.35rem);
	}
	.stage-frame.visible {
		opacity: 1;
		transform: translate(0, 0);
	}
	.stage-meta {
		display: grid;
		justify-items: center;
		gap: 0.36rem;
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
	.stage-credit {
		color: var(--muted);
		font-size: 0.63rem;
		text-align: center;
		line-height: 1.3;
	}
	.stage-credit a {
		color: inherit;
		text-decoration: underline;
		text-underline-offset: 0.16em;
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
		.motion .stage-art {
			transform: translateY(calc((1 - var(--stage)) * 0.35rem))
				scale(calc(0.78 + var(--stage) * 0.3));
			transition: transform 0.65s cubic-bezier(0.2, 0.75, 0.25, 1);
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
			top: 3.8rem;
			z-index: 2;
			display: flex;
			align-items: center;
			gap: 0.7rem;
			max-width: none;
			min-height: 5.5rem;
			margin: 0;
			background: hsl(var(--background));
			border-bottom: 1px solid var(--line);
		}
		.illustrated-stage {
			width: 5.8rem;
			flex: none;
		}
		.stage-meta {
			justify-items: start;
		}
		.stage-label,
		.stage-detail,
		.stage-credit {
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
