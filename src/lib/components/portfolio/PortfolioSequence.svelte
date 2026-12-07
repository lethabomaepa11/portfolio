<script>
	import { onMount } from 'svelte';
	import { ArrowUp } from 'lucide-svelte';

	let { kind, name = 'Lethabo Maepa' } = $props();
	let incoming = $state(false);
	let endMark = $state(null);
	let arrived = $state(false);
	const seenKey = 'lethabo-portfolio-opening-v1';

	onMount(() => {
		const media = matchMedia('(prefers-reduced-motion: reduce)');
		if (kind === 'closing') {
			if (media.matches || !('IntersectionObserver' in window)) return;
			const observer = new IntersectionObserver(
				([entry]) => {
					if (!entry.isIntersecting) return;
					arrived = true;
					observer.disconnect();
				},
				{ threshold: 0.3 }
			);
			if (endMark) observer.observe(endMark);
			return () => observer.disconnect();
		}

		// Deep links go straight to their section; there is no blocking loader or exit hold.
		if (media.matches || location.hash || scrollY > 20) return;
		try {
			if (sessionStorage.getItem(seenKey)) return;
			sessionStorage.setItem(seenKey, '1');
		} catch {
			// The intro remains non-blocking if a browser does not allow session storage.
		}
		incoming = true;
		const skip = () => (incoming = false);
		const onKey = (event) => {
			if (event.key === 'Escape') skip();
		};
		const timeout = setTimeout(skip, 860);
		window.addEventListener('keydown', onKey);
		media.addEventListener('change', skip);
		return () => {
			clearTimeout(timeout);
			window.removeEventListener('keydown', onKey);
			media.removeEventListener('change', skip);
		};
	});
</script>

{#if kind === 'opening' && incoming}
	<div class="opening-signal" data-portfolio-opening aria-hidden="true">
		<div class="shutter shutter-upper"></div>
		<div class="shutter shutter-lower"></div>
		<div class="signal-core">
			<img src="/logo/mark.svg" alt="" width="68" height="48" />
			<span>{name}</span>
			<i></i>
		</div>
	</div>
{:else if kind === 'closing'}
	<div class="closing-signal" class:arrived bind:this={endMark} data-portfolio-closing>
		<div class="closing-trace" aria-hidden="true">
			<span class="wire wire-left"></span>
			<span class="closing-mark"><img src="/logo/mark.svg" alt="" width="37" height="26" /></span>
			<span class="wire wire-right"></span>
		</div>
		<a href="#main-content" class="return-link"
			>Back to top <ArrowUp size={15} aria-hidden="true" /></a
		>
	</div>
{/if}

<style>
	.opening-signal {
		--shutter-ink: #101828;
		display: none;
	}
	.closing-signal {
		--signal: var(--portfolio-accent, hsl(var(--primary)));
		padding: clamp(1.6rem, 4vw, 3.15rem) 0 clamp(1rem, 3vw, 2.2rem);
		display: grid;
		justify-items: center;
		gap: 0.8rem;
	}
	.closing-trace {
		width: min(100%, 44rem);
		display: grid;
		grid-template-columns: minmax(0, 1fr) 4.3rem minmax(0, 1fr);
		align-items: center;
		gap: clamp(0.65rem, 2vw, 1.2rem);
	}
	.closing-mark {
		display: grid;
		place-items: center;
		width: 4.3rem;
		height: 3.25rem;
		position: relative;
		color: var(--signal);
	}
	.closing-mark::before,
	.closing-mark::after {
		content: '';
		position: absolute;
		width: 0.67rem;
		height: 0.67rem;
		opacity: 0.54;
	}
	.closing-mark::before {
		border-block-start: 1px solid;
		border-inline-start: 1px solid;
		inset: 0 auto auto 0;
	}
	.closing-mark::after {
		border-block-end: 1px solid;
		border-inline-end: 1px solid;
		inset: auto 0 0 auto;
	}
	.wire {
		height: 1px;
		background: linear-gradient(
			90deg,
			transparent,
			color-mix(in srgb, var(--signal) 66%, transparent)
		);
		position: relative;
	}
	.wire-right {
		background: linear-gradient(
			90deg,
			color-mix(in srgb, var(--signal) 66%, transparent),
			transparent
		);
	}
	.return-link {
		display: inline-flex;
		align-items: center;
		gap: 0.33rem;
		color: var(--signal);
		font-size: 0.82rem;
		text-underline-offset: 0.22em;
	}
	.return-link:hover,
	.return-link:focus-visible {
		text-decoration: underline;
	}

	@media (prefers-reduced-motion: no-preference) {
		.opening-signal {
			position: fixed;
			inset: 0;
			z-index: 80;
			display: grid;
			place-items: center;
			overflow: hidden;
			isolation: isolate;
			pointer-events: none;
		}
		.shutter {
			position: absolute;
			inset: 0;
			background: var(--shutter-ink);
			animation: 0.7s cubic-bezier(0.66, 0.03, 0.27, 0.99) both;
		}
		.shutter-upper {
			clip-path: polygon(0 0, 100% 0, 100% 43%, 0 66%);
			animation-name: signal-up;
		}
		.shutter-lower {
			clip-path: polygon(0 65.8%, 100% 42.8%, 100% 100%, 0 100%);
			animation-name: signal-down;
		}
		.signal-core {
			position: relative;
			display: grid;
			justify-items: center;
			gap: 0.6rem;
			padding: 0.75rem 1.45rem;
			color: #ecf5ff;
			font-family: 'Oxanium', system-ui, sans-serif;
			font-size: clamp(0.85rem, 2vw, 1.17rem);
			font-weight: 650;
			letter-spacing: 0.14em;
			text-transform: uppercase;
			animation: signal-core 0.64s ease both;
		}
		.signal-core::before,
		.signal-core::after {
			content: '';
			position: absolute;
			width: 0.65rem;
			height: 0.65rem;
			color: #68bbe8;
		}
		.signal-core::before {
			border-block-start: 1px solid;
			border-inline-start: 1px solid;
			inset: 0 auto auto 0;
		}
		.signal-core::after {
			border-block-end: 1px solid;
			border-inline-end: 1px solid;
			inset: auto 0 0 auto;
		}
		.signal-core i {
			width: 100%;
			height: 1px;
			background: linear-gradient(90deg, transparent, #70c8ee, transparent);
			animation: draw-trace 0.48s ease-out both;
		}
		.arrived .wire {
			animation: draw-trace 0.72s cubic-bezier(0.24, 0.69, 0.17, 1) both;
		}
		.arrived .wire-left {
			transform-origin: right center;
		}
		.arrived .wire-right {
			transform-origin: left center;
		}
		.arrived .closing-mark {
			animation: settle-mark 0.66s ease-out both;
		}
	}
	@keyframes signal-up {
		0%,
		25% {
			transform: translateY(0);
		}
		100% {
			transform: translateY(-70%);
		}
	}
	@keyframes signal-down {
		0%,
		25% {
			transform: translateY(0);
		}
		100% {
			transform: translateY(70%);
		}
	}
	@keyframes signal-core {
		0% {
			opacity: 0;
			transform: translateY(5px) scale(0.98);
		}
		24%,
		45% {
			opacity: 1;
			transform: none;
		}
		100% {
			opacity: 0;
			transform: translateY(-7px) scale(1.025);
		}
	}
	@keyframes draw-trace {
		from {
			transform: scaleX(0.04);
			opacity: 0.08;
		}
		to {
			transform: scaleX(1);
			opacity: 1;
		}
	}
	@keyframes settle-mark {
		from {
			transform: translateY(4px) scale(0.91);
			opacity: 0.47;
		}
		to {
			transform: none;
			opacity: 1;
		}
	}
</style>
