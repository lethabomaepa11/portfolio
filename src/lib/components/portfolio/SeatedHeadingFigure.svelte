<script>
	import { onMount } from 'svelte';
	let root = $state(null),
		seen = $state(false);
	onMount(() => {
		const observer = new IntersectionObserver(([entry]) => {
			if (entry.isIntersecting) {
				seen = true;
				observer.disconnect();
			}
		});
		observer.observe(root);
		return () => observer.disconnect();
	});
</script>

<span data-part="headingfigure-root" class="seated" class:seen bind:this={root} aria-hidden="true">
	<svg data-part="headingfigure-svg" viewBox="0 0 100 108" focusable="false">
		<g class="pose" stroke-linecap="round" stroke-linejoin="round">
			<path d="M12 68H91" stroke="currentColor" stroke-width="1" opacity=".4" />
			<path d="M36 65l23 5-2 24m-21-29 8 13-3 17" stroke="#46545a" stroke-width="9" fill="none" />
			<path d="M57 94h12m-29 1h-8" stroke="#46545a" stroke-width="5" fill="none" />
			<path
				d="M26 40q12-7 24 1l6 23q-12 8-27 0Z"
				fill="#24343c"
				stroke="#82948d"
				stroke-width="1"
			/>
			<path d="M33 34v8l6 5 6-5v-9" fill="#a36544" />
			<path d="M32 40l-5 4 8 9 5-6 6 6 7-9-7-4" fill="#24343c" stroke="#82948d" stroke-width=".7" />
			<g class="head">
				<ellipse cx="25" cy="24" rx="3" ry="5" fill="#935638" />
				<ellipse cx="52" cy="25" rx="3" ry="5" fill="#935638" />
				<path
					d="M26 12q13-9 25 1v14q-2 10-12 13-12-4-13-13Z"
					fill="#a36544"
					stroke="#633c2a"
					stroke-width=".8"
				/>
				<path
					d="M26 20q-6-18 7-20 14-2 19 9l1 12-5-10q-11-4-20 1Z"
					fill="#252c2e"
					stroke="#82948d"
					stroke-width=".6"
				/>
				<path d="M31 6l2-2m3 3 2-3m3 3 2-2m3 4 2-2" stroke="#59625d" stroke-width=".8" />
				<path d="M30 20h6m6 0h6" stroke="#302d29" stroke-width="1.2" />
				<ellipse cx="33" cy="23" rx="2.5" ry="1.4" fill="#eee5cc" />
				<ellipse cx="45" cy="23" rx="2.5" ry="1.4" fill="#eee5cc" />
				<circle cx="34" cy="23.5" r="1.2" fill="#252c2e" />
				<circle cx="46" cy="23.5" r="1.2" fill="#252c2e" />
				<path d="M39 24l-2 5 3 1m-5 3q5 2 9-1" fill="none" stroke="#663b2b" stroke-width=".8" />
			</g>
			<path d="M29 48l-1 12 17 2m6-13 7 11" stroke="#a36544" stroke-width="5" fill="none" />
			<g class="laptop">
				<path d="M43 45h32l-5 19H41Z" fill="#c6d4cd" stroke="#4e6862" stroke-width="1" />
				<path d="M40 64h32" stroke="#9cb5ab" stroke-width="3" />
				<path d="M56 54h7m-4-3v6" stroke="#087cca" stroke-width="1.5" />
			</g>
		</g>
	</svg>
</span>

<style>
	.seated {
		display: inline-block;
		width: 5.2rem;
		height: 5.7rem;
		flex: none;
		color: hsl(var(--muted-foreground));
		margin-block: -1.8rem -1.3rem;
		pointer-events: none;
	}
	svg {
		display: block;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	.seen .pose {
		animation: settle 0.75s ease-out both;
	}
	.seen .head {
		transform-origin: 39px 36px;
		animation: read 1.8s ease-in-out 0.75s 1 both;
	}
	@keyframes settle {
		from {
			opacity: 0;
			transform: translateY(-3px);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	@keyframes read {
		50% {
			transform: rotate(5deg);
		}
	}
	@media (max-width: 650px) {
		.seated {
			width: 3.7rem;
			height: 4rem;
			margin-block: -0.8rem -1rem;
		}
		.seated * {
			animation: none !important;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.seated * {
			animation: none !important;
		}
	}
</style>
