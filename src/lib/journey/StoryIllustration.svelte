<script>
	import { onMount } from 'svelte';
	import { Pause, Play } from 'lucide-svelte';
	import { actionForChapter } from './motion.js';
	import { growthForChapter } from './growth.js';
	let { frame, progress = 0, enabled = false } = $props();
	let root = $state(null),
		inView = $state(false),
		hidden = $state(false),
		paused = $state(false);
	const action = $derived(actionForChapter(frame.key));
	const age = $derived(growthForChapter(frame.key).maturity);
	const working = $derived(
		['study', 'request', 'build', 'server', 'ship', 'music'].includes(action)
	);
	const talking = $derived(['team', 'mentor'].includes(action));
	const ending = $derived(action === 'next');
	const scale = $derived(0.9 + age * 0.1);
	const animate = $derived(enabled && inView && !hidden && !paused);
	const note = $derived(
		{
			phone: 'TRY. LEARN. TRY AGAIN.',
			study: 'BUILDING A FOUNDATION',
			music: 'MAKING SOMETHING TO SHARE',
			request: 'FOLLOWING THE REQUEST',
			team: 'BUILDING WITH PEOPLE',
			build: 'ONE PROBLEM. ONE TEAM.',
			mentor: 'MAKING ROOM FOR OTHERS',
			server: 'LOOKING BENEATH THE SURFACE',
			graduate: 'A FOUNDATION TO BUILD ON',
			ship: 'LISTEN. BUILD. REVIEW.',
			next: 'READY FOR MORE.'
		}[action]
	);
	const left = $derived(
		action === 'phone'
			? { sleeve: 'M211 296 Q202 305 209 321', arm: 'M209 321 Q220 335 244 336' }
			: working
				? { sleeve: 'M211 296 Q207 317 231 323', arm: 'M231 323 Q258 333 294 342' }
				: { sleeve: 'M211 296 Q202 317 204 335', arm: 'M204 335 L210 361' }
	);
	const right = $derived(
		action === 'phone'
			? { sleeve: 'M266 296 Q281 309 279 324', arm: 'M279 324 Q276 334 264 336' }
			: working
				? { sleeve: 'M266 296 Q284 309 294 326', arm: 'M294 326 L326 342' }
				: talking
					? { sleeve: 'M266 296 Q282 309 287 327', arm: 'M287 327 Q304 326 313 306' }
					: { sleeve: 'M266 296 Q278 315 276 335', arm: 'M276 335 L272 361' }
	);
	onMount(() => {
		const observer = new IntersectionObserver(([entry]) => (inView = entry.isIntersecting));
		observer.observe(root);
		const sync = () => (hidden = document.hidden);
		sync();
		document.addEventListener('visibilitychange', sync);
		return () => {
			observer.disconnect();
			document.removeEventListener('visibilitychange', sync);
		};
	});
</script>

<div
	data-part="storydrawing-root"
	class="drawing"
	class:animated={animate}
	style:--typing-pace={1.5 + age + 's'}
	bind:this={root}
>
	<svg data-part="storydrawing-svg" viewBox="0 0 640 560" aria-hidden="true" focusable="false">
		<rect x="22" y="20" width="596" height="520" rx="18" fill="#eee8dc" />
		<rect x="30" y="25" width="580" height="508" rx="14" fill="#fbf8ef" stroke="#c7c2b6" />
		<path d="M79 28V531" stroke="#e1b9a3" stroke-width="1" />
		{#each [100, 144, 188, 232, 276, 320, 364, 408, 452, 496] as y}
			<path d={'M32 ' + y + 'H609'} stroke="#d7d9ce" stroke-width=".65" />
		{/each}
		<path d="M567 25V65H609" fill="#eee8dc" stroke="#c7c2b6" />
		<path d="M567 25L609 65" stroke="#c7c2b6" />
		{#each [98, 230, 362, 494] as y}
			<ellipse cx="51" cy={y} rx="7" ry="10" fill="#ded6c8" />
			<path d={'M37 ' + (y - 7) + 'q-22 7 0 14'} fill="none" stroke="#797c70" stroke-width="3" />
		{/each}
		<text data-part="storydrawing-note" x="103" y="70" class="note">{note}</text>
		<path d="M104 83H157" stroke="#087cca" stroke-width="3" />
		<path d="M119 456H526" stroke="#7e877c" stroke-width="1.5" />
		<path d="M119 461H298" stroke="#c2c5ba" stroke-width="1" />

		{#key frame.key}
			<g
				class="props"
				stroke="#273e39"
				stroke-width="2.5"
				stroke-linecap="round"
				stroke-linejoin="round"
			>
				{#if working || talking}
					<path d="M294 353H500M308 354L300 451M484 354L493 451" fill="none" />
					{#if working}
						<path d="M344 344V268q0-6 6-6h111q7 0 7 7v75" fill="#e4e9df" />
						<path d="M351 338V271H460V338" fill="#fbf8ef" stroke="#9da99b" />
						<path d="M330 345H477L484 353H322Z" fill="#bcc9c1" />
						{#if action === 'music'}
							{#each [24, 43, 18, 52, 32, 46, 22] as height, i}
								<path
									class="music-line"
									style:animation-delay={i * -0.17 + 's'}
									d={'M' + (366 + i * 12) + ' 324v-' + height}
									stroke="#087cca"
									stroke-width="5"
								/>
							{/each}
						{:else}
							<path
								class="code-line"
								d="M364 287h49m-49 13h72m-62 13h38m-48 13h67"
								fill="none"
								stroke="#087cca"
								stroke-width="3"
							/>
						{/if}
					{/if}
					{#if talking || action === 'build' || action === 'ship'}
						<g transform="translate(70,0)">
							<path
								d="M426 339l-2 103m23-103 8 103"
								fill="none"
								stroke="#52645c"
								stroke-width="14"
							/>
							<path
								d="M424 441l-9 8h21m18-8 11 8h-22"
								stroke="#52645c"
								stroke-width="5"
								fill="none"
							/>
							<circle cx="436" cy="239" r="21" fill="#caa47e" />
							<circle cx="430" cy="239" r="1.5" fill="#273e39" />
							<circle cx="443" cy="239" r="1.5" fill="#273e39" />
							<path d="M432 249q5 3 10-1" fill="none" stroke-width="1" />
							<path d="M415 236q-1-25 22-23 24 1 20 27-8-15-42-4" fill="#65645b" />
							<path d="M408 291q0-27 29-27t29 27v51h-57Z" fill="#bcc9c1" />
							<path d="M413 294l-23 27-14-8" fill="none" stroke="#caa47e" stroke-width="12" />
							<path
								d="M355 145h117q8 0 8 8v34q0 8-8 8h-29l-13 12v-12h-75q-8 0-8-8v-34q0-8 8-8Z"
								fill="#fbf8ef"
								stroke="#9da99b"
							/>
							<path class="listening" d="M362 162h54m-54 13h91" stroke="#087cca" stroke-width="2" />
						</g>
					{/if}
					{#if action === 'study'}
						<path d="M397 352v-20h78v20m-69-20v-18h61v18" fill="#e5c5ab" />
						<path d="M407 321h52m-54 19h64" stroke="#fbf8ef" />
					{/if}
					{#if action === 'request' || action === 'server'}
						<path
							d="M366 173h-36v53h28m100-50h39v53h-25"
							fill="none"
							stroke="#087cca"
							stroke-dasharray="4 6"
						/>
						<rect x="365" y="151" width="87" height="46" rx="5" fill="#d6e4df" />
						<text data-part="storydrawing-api" x="390" y="180" class="small">API</text>
					{/if}
				{:else if ending}
					<path
						class="future-path"
						d="M280 454q71 0 111-36t130-37"
						fill="none"
						stroke="#087cca"
						stroke-width="3"
						stroke-dasharray="5 9"
					/>
					<path d="M503 374l18 7-12 14" fill="none" stroke="#087cca" />
					<path d="M398 269v-41m-21 21h42" stroke="#bdcaba" stroke-width="1" />
					<text data-part="storydrawing-next" x="356" y="320" class="next">More to learn.</text>
					<text data-part="storydrawing-next-line" x="356" y="342" class="next">More to build.</text
					>
				{/if}
			</g>
		{/key}

		<g class="person" transform={'translate(0 ' + 455 * (1 - scale) + ') scale(' + scale + ')'}>
			<ellipse cx="240" cy="454" rx="61" ry="5" fill="#d9dcd0" />
			<path
				d="M221 364L218 442m34-78 9 78"
				fill="none"
				stroke="#28343b"
				stroke-width="23"
				stroke-linecap="round"
			/>
			<path
				d="M218 440l-12 9h28m25-9 14 9h-29"
				fill="#28343b"
				stroke="#28343b"
				stroke-width="7"
				stroke-linejoin="round"
			/>
			<g class="chest">
				<path
					d="M212 284q26-17 54 0l9 26-11 62h-53l-9-63Z"
					fill={age > 0.7 ? '#202b32' : '#56756c'}
					stroke="#253b37"
					stroke-width="2"
				/>
				<path d="M230 272v14l9 9 10-9v-14" fill="#935638" stroke="#273e39" stroke-width="1.5" />
				<path
					d="M230 283l-11 5 12 15 8-8 9 8 12-15-11-5"
					fill={age > 0.7 ? '#202b32' : '#56756c'}
					stroke="#a5b1a5"
					stroke-width="1"
				/>
				<path d="M239 296v21" stroke="#95a99b" stroke-width="1" />
				<circle cx="242" cy="307" r="1.4" fill="#cbd3c6" />
			</g>
			<g
				class="head"
				style:--gaze={ending ? '-.035turn' : action === 'phone' ? '.025turn' : '0turn'}
			>
				<ellipse cx="210" cy="249" rx="5" ry="9" fill="#935638" />
				<ellipse cx="269" cy="249" rx="5" ry="9" fill="#935638" />
				<path
					d="M214 227q24-13 51 1l-2 30q-3 16-23 22-23-7-25-22Z"
					fill="#a36544"
					stroke="#633c2a"
					stroke-width="1.5"
				/>
				<path d="M214 238q-7-28 14-32 25-6 37 10l1 23-6-17q-23-8-43 1Z" fill="#252c2e" />
				<path
					d="M221 212l4-3m4 4 3-4m4 3 3-4m4 4 3-3m4 5 3-4"
					stroke="#58605b"
					stroke-width="1.5"
				/>
				<path d="M221 242l11-1m15 0 11 2" fill="none" stroke="#302d29" stroke-width="2" />
				<g class="eyes">
					<ellipse cx="227" cy="247" rx="4.5" ry="2.2" fill="#eee5cc" />
					<ellipse cx="252" cy="247" rx="4.5" ry="2.2" fill="#eee5cc" />
					<circle cx="228" cy="247" r="2" fill="#252c2e" />
					<circle cx="253" cy="247" r="2" fill="#252c2e" />
				</g>
				<path
					d="M239 247l-3 10 6 1m-11 8q9 4 17-1"
					fill="none"
					stroke="#663b2b"
					stroke-width="1.2"
				/>
				{#if age > 0.6}<path
						d="M230 263l7-1m4 0 7 1m-13 9h10"
						stroke="#3a342c"
						stroke-width="1"
						opacity=".75"
					/>{/if}
				{#if action === 'graduate'}
					<path d="M208 215l31-13 34 13-34 12Z" fill="#28343b" stroke="#273e39" stroke-width="2" />
					<path d="M268 217v22l3 5" fill="none" stroke="#087cca" stroke-width="2" />
				{/if}
				{#if action === 'music'}
					<path
						d="M210 247v-10q0-25 29-25 30 0 30 25v10"
						fill="none"
						stroke="#087cca"
						stroke-width="4"
					/>
					<rect x="205" y="237" width="9" height="21" rx="4" fill="#28343b" />
					<rect x="265" y="237" width="9" height="21" rx="4" fill="#28343b" />
				{/if}
			</g>
			{#if action === 'phone'}
				<g class="phone" stroke="#28343b" stroke-width="2">
					<rect x="245" y="313" width="24" height="37" rx="4" fill="#28343b" />
					<rect x="248" y="317" width="18" height="27" rx="1" fill="#e7eee4" />
					<path d="M251 324h10m-10 5h7m-7 5h10" stroke="#087cca" stroke-width="1" />
				</g>
			{/if}
			<g class:typing={working} stroke-linecap="round" fill="none">
				<path d={left.sleeve} stroke={age > 0.7 ? '#202b32' : '#56756c'} stroke-width="17" />
				<path d={right.sleeve} stroke={age > 0.7 ? '#202b32' : '#56756c'} stroke-width="17" />
				<path d={left.arm} stroke="#a36544" stroke-width="11" />
				<path d={right.arm} stroke="#a36544" stroke-width="11" />
			</g>
			{#if action === 'graduate'}
				<path d="M205 352l46 9 3-10-46-9Z" fill="#fbf8ef" stroke="#273e39" stroke-width="2" />
				<path d="M230 347l-2 10" stroke="#087cca" stroke-width="4" />
			{/if}
		</g>
		<path
			d={'M104 509H' + (104 + Math.min(1, Math.max(0, progress)) * 432)}
			stroke="#087cca"
			stroke-width="2"
		/>
		<text data-part="storydrawing-footer" x="104" y="493" class="footer"
			>A FEW NOTES FROM THE JOURNEY</text
		>
	</svg>
	{#if enabled}
		<button
			data-part="storydrawing-pause"
			type="button"
			aria-label={paused ? 'Play animation' : 'Pause animation'}
			onclick={() => (paused = !paused)}
		>
			{#if paused}<Play size={14} />{:else}<Pause size={14} />{/if}
		</button>
	{/if}
</div>

<style>
	.drawing {
		position: absolute;
		inset: 0;
		color: #283d36;
	}
	svg {
		display: block;
		width: 100%;
		height: 100%;
	}
	text {
		stroke: none;
		fill: #374d43;
		font-family: ui-monospace, monospace;
	}
	.note {
		font-size: 13px;
		letter-spacing: 1.1px;
		font-weight: 600;
	}
	.small {
		font-size: 18px;
	}
	.next {
		font-size: 15px;
	}
	.footer {
		font-size: 10px;
		letter-spacing: 1px;
		fill: #65796a;
	}
	.person {
		transition: transform 0.8s ease;
	}
	.head {
		transform: rotate(var(--gaze));
		transform-origin: 240px 266px;
		transition: transform 0.8s ease;
	}
	.animated .eyes {
		animation: blink 7s infinite;
		transform-box: fill-box;
		transform-origin: center;
	}
	.animated .chest {
		animation: breathe 5s ease-in-out infinite;
		transform-origin: 240px 370px;
	}
	.animated .typing {
		animation: typing var(--typing-pace) ease-in-out infinite;
	}
	.animated .props {
		animation: arrive 0.5s ease-out both;
	}
	.animated .code-line {
		stroke-dasharray: 220;
		animation: ink 4s ease-out infinite;
	}
	.animated .music-line {
		animation: wave 1.2s ease-in-out infinite;
		transform-origin: bottom;
		transform-box: fill-box;
	}
	.drawing:not(.animated) * {
		animation: none !important;
		transition: none !important;
	}
	button {
		position: absolute;
		right: 0.45rem;
		bottom: 0.45rem;
		display: grid;
		place-items: center;
		width: 2rem;
		height: 2rem;
		border: 1px solid hsl(var(--border));
		border-radius: 50%;
		background: hsl(var(--background));
		color: hsl(var(--foreground));
	}
	button:focus-visible {
		outline: 2px solid hsl(var(--primary));
		outline-offset: 3px;
	}
	@keyframes blink {
		0%,
		44%,
		48%,
		100% {
			transform: scaleY(1);
		}
		46% {
			transform: scaleY(0.12);
		}
	}
	@keyframes breathe {
		50% {
			transform: scaleY(1.008);
		}
	}
	@keyframes typing {
		20%,
		65% {
			transform: translateY(0.8px);
		}
		40%,
		85% {
			transform: translateY(-0.5px);
		}
	}
	@keyframes arrive {
		from {
			opacity: 0;
			transform: translateY(3px);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	@keyframes ink {
		0% {
			stroke-dashoffset: 220;
		}
		70%,
		100% {
			stroke-dashoffset: 0;
		}
	}
	@keyframes wave {
		50% {
			transform: scaleY(0.5);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.drawing * {
			animation: none !important;
			transition: none !important;
		}
	}
</style>
