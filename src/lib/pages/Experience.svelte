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
			<div class="motif" aria-hidden="true" style:--stage={stage}>
				<svg viewBox="0 0 216 216" fill="none" aria-hidden="true">
					<circle class="orbit orbit-outer" cx="108" cy="107" r="88" />
					<circle class="orbit" cx="108" cy="107" r="66" />
					<circle class="orbit orbit-inner" cx="108" cy="107" r="43" />
					<path class="cross" d="M108 12v190M12 107h192" />
					<path class="track" d="M25 155c29 2 52-9 72-26 25-22 46-44 83-47" />
					<circle class="seed" cx="25" cy="155" r="3" />
					<circle class="spark" cx="181" cy="82" r="4" />
					<path class="stars" d="M167 41v14m-7-7h14M48 79v10m-5-5h10m118 56v12m-6-6h12" />
					<ellipse class="ground" cx="109" cy="167" rx="43" ry="10" />
					<g class="person">
						<circle class="head" cx="108" cy="62" r="11" />
						<path class="body" d="M108 84v37m0-29-23 18m23-18 23 14m-23 15-13 35m13-35 14 35" />
						<path class="detail" d="M94 157h-10m38 0h10" />
					</g>
				</svg>
				<div class="chapter-count">
					<span>CHAPTER</span>
					<strong>{chapterNumber(active)}</strong>
					<span class="chapter-total">/ {String(count).padStart(2, '0')}</span>
				</div>
			</div>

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
	.motif svg {
		display: block;
		width: 100%;
	}
	.orbit {
		stroke: var(--line);
		stroke-width: 0.9;
	}
	.orbit-outer {
		stroke-dasharray: 2 6;
	}
	.orbit-inner {
		opacity: 0.65;
	}
	.cross {
		stroke: var(--line);
		stroke-width: 0.75;
		stroke-dasharray: 2 5;
	}
	.track {
		stroke: currentColor;
		opacity: 0.38;
		stroke-width: 1.2;
		stroke-dasharray: 4 5;
	}
	.seed {
		fill: currentColor;
		opacity: 0.55;
	}
	.spark {
		fill: currentColor;
		opacity: 0.8;
	}
	.stars {
		stroke: currentColor;
		opacity: 0.5;
		stroke-width: 1.3;
		stroke-linecap: round;
	}
	.ground {
		fill: currentColor;
		opacity: 0.11;
	}
	.head {
		fill: var(--surface);
		stroke: currentColor;
		stroke-width: 4;
	}
	.body {
		stroke: currentColor;
		stroke-width: 7;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.detail {
		stroke: currentColor;
		stroke-width: 4;
		stroke-linecap: round;
	}
	.person {
		transform-origin: 50% 76%;
		transform: scale(0.95);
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
		.motion .person {
			transform: translateY(calc((1 - var(--stage)) * 0.95rem))
				scale(calc(0.72 + var(--stage) * 0.37));
			transition: transform 0.55s cubic-bezier(0.2, 0.75, 0.25, 1);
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
			position: static;
			display: flex;
			align-items: center;
			gap: 0.38rem;
			max-width: none;
			margin: -0.35rem 0 -0.3rem -0.35rem;
		}
		.motif svg {
			width: 5rem;
		}
		.journey-list {
			--marker-size: 2rem;
		}
	}
</style>
