<script>
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import {
		defaultHiringPrompt,
		hiringPromptDelay,
		advanceVisibleTime
	} from '$lib/hiring-prompt.js';
	let { settings, preview = false, blocked = false, resume = null } = $props();
	const config = $derived(settings ?? defaultHiringPrompt);
	let visible = $state(false);
	const key = 'portfolio-hiring-peek';
	function dismiss() {
		visible = false;
	}
	$effect(() => {
		if (blocked && !preview) visible = false;
	});
	onMount(() => {
		if (preview) {
			visible = true;
			return;
		}
		try {
			if (sessionStorage.getItem(key)) return;
		} catch {
			/* Continue without persistent storage. */
		}
		let elapsed = 0,
			last = performance.now(),
			shown = false;
		const resetClock = () => (last = performance.now());
		const editing = () =>
			document.activeElement?.matches('input,textarea,select,[contenteditable=true]');
		const tick = () => {
			const now = performance.now();
			elapsed = advanceVisibleTime(
				elapsed,
				now - last,
				!document.hidden && config.enabled && !blocked
			);
			last = now;
			if (
				shown ||
				elapsed < hiringPromptDelay ||
				!config.enabled ||
				blocked ||
				document.hidden ||
				editing() ||
				document.querySelector(
					'dialog[open],[role=dialog][aria-modal=true],[data-portfolio-opening],[data-portfolio-closing]'
				)
			)
				return;
			shown = true;
			visible = true;
			try {
				sessionStorage.setItem(key, 'shown');
			} catch {
				/* Keep the current page state. */
			}
		};
		const focus = () => {
			if (editing()) visible = false;
		};
		const timer = setInterval(tick, 250);
		document.addEventListener('visibilitychange', resetClock);
		document.addEventListener('focusin', focus);
		return () => {
			clearInterval(timer);
			document.removeEventListener('visibilitychange', resetClock);
			document.removeEventListener('focusin', focus);
		};
	});
</script>

{#if visible && config.enabled && (!blocked || preview)}
	<aside data-part="hiringpeek-root" class="peek" class:preview aria-label="Hiring enquiry">
		<div data-part="hiringpeek-message" class="message">
			<button
				data-part="hiringpeek-dismiss"
				class="dismiss"
				type="button"
				onclick={dismiss}
				aria-label="Dismiss hiring prompt">×</button
			>
			<p data-part="hiringpeek-question" class="question" aria-live="polite">
				Are you hiring for {config.targetRole} roles?
			</p>
			<div data-part="hiringpeek-links" class="links">
				<a data-part="hiringpeek-contact" href={resolve('/contact')} onclick={dismiss}
					>Let’s talk ↗</a
				>
				{#if resume}<a
						data-part="hiringpeek-resume"
						href={resume}
						target="_blank"
						rel="noreferrer"
						onclick={dismiss}>View my CV</a
					>{/if}
			</div>
		</div>
		<svg
			data-part="hiringpeek-portrait"
			class="portrait"
			viewBox="0 0 120 180"
			aria-hidden="true"
			focusable="false"
		>
			<path d="M85 114q-37 1-40 66h75v-62Z" fill="#24343c" stroke="#15282f" stroke-width="2" />
			<path d="M65 104v18l16 11 14-14-5-19" fill="#a36544" />
			<path d="M66 115l-12 10 17 16 10-8 10 8 18-18-16-8" fill="#24343c" stroke="#84958b" />
			<g class="head">
				<ellipse cx="48" cy="76" rx="6" ry="11" fill="#935638" />
				<ellipse cx="101" cy="77" rx="5" ry="10" fill="#935638" />
				<path
					d="M50 49q25-15 48 1l-1 37q-3 19-22 26-22-7-25-25Z"
					fill="#a36544"
					stroke="#633c2a"
					stroke-width="1.5"
				/>
				<path d="M49 65q-8-27 11-34 21-7 39 8l2 29-8-21q-20-8-39 2Z" fill="#252c2e" />
				<path d="M58 39l3-3m4 3 3-4m4 4 3-4m4 5 3-4m4 6 3-4" stroke="#59625d" stroke-width="1.5" />
				<path d="M57 66q5-4 12-3m12 0q7-1 12 3" stroke="#302d29" fill="none" stroke-width="2" />
				<ellipse cx="63" cy="74" rx="5" ry="2.8" fill="#eee5cc" />
				<ellipse cx="87" cy="74" rx="5" ry="2.8" fill="#eee5cc" />
				<g class="glance" fill="#252c2e"
					><circle cx="61" cy="74" r="2.4" /><circle cx="85" cy="74" r="2.4" /></g
				>
				<path d="M75 75l-4 12 7 1m-12 9q9 4 17-1" fill="none" stroke="#663b2b" stroke-width="1.3" />
				<path d="M64 94l7-1m5 0 7 1m-13 10h11" stroke="#3a342c" stroke-width="1" opacity=".7" />
			</g>
			<path
				d="M67 158q-29-14-38-25"
				fill="none"
				stroke="#24343c"
				stroke-width="19"
				stroke-linecap="round"
			/>
			<path d="M29 133l-9-13" stroke="#a36544" stroke-width="12" stroke-linecap="round" />
			<path
				d="M19 123l-2-12m4 12v-13m4 15 1-12"
				stroke="#a36544"
				stroke-width="4"
				stroke-linecap="round"
			/>
		</svg>
	</aside>
{/if}

<style>
	.peek {
		overflow: hidden;
		position: fixed;
		right: 0;
		bottom: calc(env(safe-area-inset-bottom, 0px) + 1.25rem);
		z-index: 35;
		width: min(22rem, calc(100vw - 1rem));
		min-height: 12rem;
		pointer-events: none;
		animation: peek-in 2.6s cubic-bezier(0.22, 0.65, 0.3, 1) both;
	}
	.message {
		position: relative;
		margin-right: 5.3rem;
		padding: 1.1rem 1.8rem 1rem 1rem;
		border: 1px solid hsl(var(--border));
		border-radius: 1rem 1rem 0.2rem 1rem;
		background: hsl(var(--card));
		color: hsl(var(--foreground));
		box-shadow: 0 6px 24px #0002;
		pointer-events: auto;
	}
	.question {
		font-size: 0.94rem;
		line-height: 1.5;
		font-weight: 550;
	}
	.links {
		display: flex;
		gap: 0.85rem;
		flex-wrap: wrap;
		margin-top: 0.7rem;
		font-size: 0.8rem;
	}
	a {
		color: hsl(var(--primary));
		text-decoration: underline;
		text-underline-offset: 3px;
	}
	.dismiss {
		position: absolute;
		right: 0.15rem;
		top: 0.15rem;
		width: 2rem;
		height: 2rem;
		font-size: 1.3rem;
		line-height: 1;
		border-radius: 50%;
	}
	.portrait {
		position: absolute;
		right: -1.2rem;
		bottom: 0;
		width: 7rem;
		height: 10.5rem;
		filter: drop-shadow(-3px 2px 4px #0002);
	}
	.head {
		transform-origin: 77px 108px;
		animation: shy-look 4s ease-in-out 2.6s 1 both;
	}
	.glance {
		animation: glance 4s ease-in-out 2.6s 1;
	}
	.preview,
	.preview * {
		animation: none !important;
	}
	button:focus-visible,
	a:focus-visible {
		outline: 2px solid hsl(var(--primary));
		outline-offset: 3px;
	}
	@keyframes peek-in {
		from {
			transform: translateX(110%);
		}
		to {
			transform: translateX(0);
		}
	}
	@keyframes shy-look {
		0%,
		100% {
			transform: rotate(-7deg);
		}
		45% {
			transform: rotate(-12deg);
		}
	}
	@keyframes glance {
		45% {
			transform: translateX(-1px);
		}
	}
	@media (max-width: 650px) {
		.peek {
			width: min(19rem, calc(100vw - 0.8rem));
			min-height: 10.5rem;
		}
		.message {
			margin-right: 4.6rem;
			padding: 0.9rem 1.8rem 0.9rem 0.85rem;
		}
		.portrait {
			width: 6rem;
			height: 9rem;
		}
		.question {
			font-size: 0.87rem;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.peek,
		.peek * {
			animation: none !important;
			transition: none !important;
		}
	}
</style>
