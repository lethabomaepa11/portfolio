<script>
	import { Check, Play, Sparkles } from 'lucide-svelte';

	let { selection = 0 } = $props();
	let replay = $state(0);
	const steps = ['Request', 'App spec', 'Preview'];
</script>

<section class="mosaic-demo" aria-labelledby="mosaic-demo-title">
	<div class="demo-bar">
		<div>
			<span class="eyebrow"><Sparkles size={14} aria-hidden="true" /> Mosaic Cloud</span>
			<h2 id="mosaic-demo-title">From brief to preview</h2>
		</div>
		<button type="button" onclick={() => replay++} aria-label="Play Mosaic demo">
			<Play size={14} aria-hidden="true" /> Play demo
		</button>
	</div>

	{#key selection + replay}
		<div class="demo-steps" class:playing={selection + replay > 0}>
			<ol aria-label="How the demo works">
				{#each steps as step, i (step)}
					<li><span aria-hidden="true">0{i + 1}</span> {step}</li>
				{/each}
			</ol>
			<div class="request stage">
				<span>Sample request</span>
				<p>“Build a purchase request app where managers approve spending.”</p>
			</div>
			<div class="spec stage">
				<Check size={15} aria-hidden="true" />
				<span><strong>App spec</strong> · Request form, manager approval, status tracking</span>
			</div>
			<div class="preview stage" aria-label="Illustrative purchase request screen">
				<div class="preview-bar">
					<strong>Purchase requests</strong><span>Example preview</span>
				</div>
				<div class="preview-row">
					<span>New office monitor</span><span class="badge">Awaiting approval</span>
				</div>
			</div>
		</div>
	{/key}
</section>

<style>
	.mosaic-demo {
		display: grid;
		gap: 1.05rem;
		color: #edf5ff;
		border: 1px solid #324969;
		border-radius: 0.9rem;
		background: radial-gradient(ellipse at 95% 0%, #243e66 0%, transparent 65%), #111e33;
		padding: clamp(0.8rem, 2.3vw, 1.4rem);
	}
	.demo-bar,
	.preview-bar,
	.preview-row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem 0.7rem;
	}
	h2 {
		margin: 0.28rem 0 0;
		font-size: clamp(1.15rem, 2.5vw, 1.5rem);
		line-height: 1.2;
		font-weight: 690;
		letter-spacing: -0.035em;
	}
	.eyebrow {
		display: flex;
		align-items: center;
		gap: 0.35rem;
		color: #a3d2ff;
		font-size: 0.72rem;
		line-height: 1.3;
		font-weight: 700;
		letter-spacing: 0.09em;
		text-transform: uppercase;
	}
	button {
		display: none;
		align-items: center;
		gap: 0.4rem;
		padding: 0.38rem 0.65rem;
		min-height: 2.5rem;
		border: 1px solid #577496;
		border-radius: 0.5rem;
		background: #263c5b;
		color: #eff6ff;
		font-size: 0.76rem;
		font-weight: 650;
		white-space: nowrap;
	}
	button:hover {
		background: #334f75;
	}
	button:focus-visible {
		outline: 2px solid #bbddff;
		outline-offset: 3px;
	}
	.demo-steps {
		display: grid;
		gap: 0.55rem;
	}
	ol {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 0.35rem;
		list-style: none;
		margin: 0;
		padding: 0;
		font-size: 0.73rem;
		font-weight: 650;
		color: #c1d3eb;
	}
	li {
		border-bottom: 1px solid #425b7f;
		padding-bottom: 0.35rem;
	}
	li span {
		color: #93c6ff;
		font-variant-numeric: tabular-nums;
		margin-right: 0.15rem;
	}
	.request,
	.spec,
	.preview {
		border: 1px solid #3a5378;
		border-radius: 0.55rem;
	}
	.request {
		background: #182942;
		padding: 0.55rem 0.7rem;
	}
	.request > span {
		color: #a6bede;
		font-size: 0.69rem;
		font-weight: 650;
	}
	.request p {
		margin: 0.12rem 0 0;
		font-size: 0.84rem;
		line-height: 1.42;
	}
	.spec {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		padding: 0.45rem 0.65rem;
		color: #c8ecdc;
		background: #1a3540;
		font-size: 0.73rem;
	}
	.spec :global(svg) {
		flex: none;
	}
	.preview {
		color: #e3efff;
		overflow: hidden;
		background: #182942;
		font-size: 0.75rem;
	}
	.preview-bar,
	.preview-row {
		padding: 0.45rem 0.65rem;
	}
	.preview-bar {
		background: #263c5b;
	}
	.preview-bar > span {
		color: #c2d5ef;
		font-size: 0.66rem;
	}
	.badge {
		color: #fff0b8;
		padding: 0.1rem 0.4rem;
		border-radius: 0.3rem;
		background: #57482d;
		font-size: 0.66rem;
	}
	@media (prefers-reduced-motion: no-preference) {
		button {
			display: inline-flex;
		}
		.playing .stage {
			animation: demo-appear 260ms ease-out both;
		}
		.playing .spec {
			animation-delay: 340ms;
		}
		.playing .preview {
			animation-delay: 680ms;
		}
	}
	@keyframes demo-appear {
		from {
			opacity: 0;
			transform: translateY(0.4rem);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}
</style>
