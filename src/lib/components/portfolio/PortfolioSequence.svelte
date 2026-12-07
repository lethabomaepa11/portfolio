<script>
	import { onMount } from 'svelte';
	import { onNavigate } from '$app/navigation';
	import { page } from '$app/state';

	let { name = 'Lethabo Maepa' } = $props();
	let phase = $state('initial');
	let timeout;
	let release;
	let openingQueued = false;
	let generation = 0;

	const motionAllowed = () =>
		!document.hidden && !matchMedia('(prefers-reduced-motion: reduce)').matches;

	function isPublic(url) {
		return url && !/^\/editor(?:\/|$)/.test(url.pathname) && !url.searchParams.has('studioCanvas');
	}

	function clearSignal() {
		clearTimeout(timeout);
		clearExitWait();
		phase = '';
	}

	function clearExitWait() {
		if (release) release();
		release = undefined;
	}

	function openSignal() {
		if (!motionAllowed()) return;
		clearSignal();
		phase = 'opening';
		timeout = setTimeout(clearSignal, 760);
	}

	function onWindowShow(event) {
		// New documents paint the initial shutters in server-rendered HTML.
		// A back/forward-cache restore instead replays them when the window returns.
		if (!event.persisted) return;
		openingQueued = isPublic(page.url) && !location.hash && scrollY < 20;
		showQueuedOpening();
	}

	function playOutbound(event) {
		if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.altKey ||
			event.ctrlKey || event.shiftKey || !motionAllowed() || !isPublic(page.url)) return;
		const link = event.composedPath().find((element) => element instanceof HTMLAnchorElement);
		if (!link?.hasAttribute('href') || link.hasAttribute('download') || link.hasAttribute('ping') ||
			link.hasAttribute('referrerpolicy') || link.relList.contains('noreferrer') ||
			(link.target && link.target.toLowerCase() !== '_self')) return;
		const url = new URL(link.href, location.href);
		if (!['http:', 'https:'].includes(url.protocol) || url.origin === location.origin) return;
		event.preventDefault();
		clearSignal();
		phase = 'closing';
		timeout = setTimeout(() => location.assign(url.href), 250);
	}

	function showQueuedOpening() {
		if (!openingQueued || document.hidden) return;
		openingQueued = false;
		openSignal();
	}

	function onWindowHide() {
		generation++;
		openingQueued = false;
		clearSignal();
	}

	onMount(() => {
		if (location.hash || !motionAllowed() || scrollY > 20) clearSignal();
		else timeout = setTimeout(clearSignal, 760);
		window.addEventListener('click', playOutbound);
		const media = matchMedia('(prefers-reduced-motion: reduce)');
		const onMotionChange = () => {
			if (media.matches) onWindowHide();
		};
		media.addEventListener('change', onMotionChange);
		return () => {
			window.removeEventListener('click', playOutbound);
			media.removeEventListener('change', onMotionChange);
			onWindowHide();
		};
	});

	onNavigate(({ from, to, willUnload }) => {
		if (willUnload || !motionAllowed() || !isPublic(from?.url) || !isPublic(to?.url)) return;
		if (from.url.pathname === to.url.pathname || to.url.hash) return;
		clearSignal();
		phase = 'closing';
		const current = ++generation;
		// This only delays an in-app route change, never the browser's unload or tab close.
		return new Promise((resolve) => {
			release = () => {
				release = undefined;
				resolve(() => {
					if (current === generation) openSignal();
				});
			};
			timeout = setTimeout(clearExitWait, 250);
		});
	});
</script>

<svelte:window
	onpageshow={onWindowShow}
	onpagehide={onWindowHide}
	onkeydown={(event) => {
		if (event.key === 'Escape') onWindowHide();
	}}
/>
<svelte:document
	onvisibilitychange={() => {
		if (document.hidden) clearSignal();
		else showQueuedOpening();
	}}
/>

{#if phase}
	{#key phase}
		<div data-part="portfoliosequence-opening-signal"
			class="opening-signal"
			class:closing={phase === 'closing'}
			class:initial={phase === 'initial'}
			data-portfolio-opening={phase !== 'closing' ? '' : undefined}
			data-portfolio-closing={phase === 'closing' ? '' : undefined}
			aria-hidden="true"
		>
			<div data-part="portfoliosequence-shutter" class="shutter shutter-upper"></div>
			<div data-part="portfoliosequence-shutter-2" class="shutter shutter-lower"></div>
			<div data-part="portfoliosequence-signal-core" class="signal-core">
				<img data-part="portfoliosequence-img" src="/logo/mark.svg" alt="" width="68" height="48" />
				<span data-part="portfoliosequence-span">{name}</span>
				<i data-part="portfoliosequence-i"></i>
			</div>
		</div>
	{/key}
{/if}

<style>
	.opening-signal {
		--shutter-ink: #101828;
		display: none;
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
		.initial {
			animation: clear-initial 0s linear 0.76s forwards;
		}
		:global(html:has(:target)) .initial {
			display: none;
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
		.closing .shutter {
			animation-duration: 0.24s;
			animation-direction: reverse;
		}
		.closing .signal-core {
			animation: close-core 0.24s ease-out both;
		}
	}
	@keyframes clear-initial {
		to { visibility: hidden; }
	}
	@keyframes close-core {
		from {
			opacity: 0;
			transform: scale(0.98);
		}
		to {
			opacity: 1;
			transform: none;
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
</style>
