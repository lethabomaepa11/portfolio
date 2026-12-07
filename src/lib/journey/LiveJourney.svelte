<script>
	import { onMount } from 'svelte';
	import { Pause, Play } from 'lucide-svelte';

	let { frame, progress, enabled } = $props();
	let canvas = $state(null);
	let mounted = $state(false);
	let inView = $state(false);
	let hidden = $state(false);
	let paused = $state(false);
	let drawn = $state(false);
	let failed = $state(false);
	let controller = $state.raw(null);
	let attempted = false;
	let alive = true;

	function stopOnContextLoss(event) {
		event.preventDefault();
		failed = true;
		controller?.dispose();
		controller = null;
	}

	onMount(() => {
		alive = true;
		const syncVisibility = () => (hidden = document.hidden);
		const observer = new IntersectionObserver(([entry]) => (inView = entry.isIntersecting));
		observer.observe(canvas);
		document.addEventListener('visibilitychange', syncVisibility);
		syncVisibility();
		mounted = true;
		return () => {
			alive = false;
			observer.disconnect();
			document.removeEventListener('visibilitychange', syncVisibility);
			controller?.dispose();
		};
	});

	$effect(() => {
		if (!mounted || !inView || !enabled || failed || attempted) return;
		attempted = true;
		import('./live-scene.js')
			.then(({ mountJourney }) => {
				if (alive)
					controller = mountJourney(
						canvas,
						crypto.getRandomValues(new Uint32Array(4)),
						() => (drawn = true)
					);
			})
			.catch(() => (failed = true));
	});

	$effect(() => {
		controller?.change({
			chapter: frame.key,
			title: frame.label,
			subtitle: frame.details,
			progress
		});
		if (enabled && inView && !hidden && !paused && !failed) controller?.resume();
		else controller?.pause();
	});
</script>

<canvas
	bind:this={canvas}
	class:running={enabled && drawn && !failed && !paused}
	aria-hidden="true"
	onwebglcontextlost={stopOnContextLoss}
></canvas>
{#if enabled && drawn && !failed}
	<button
		aria-label={paused ? 'Play animation' : 'Pause animation'}
		type="button"
		onclick={() => (paused = !paused)}
	>
		{#if paused}<Play size={14} />{:else}<Pause size={14} />{/if}
	</button>
{/if}

<style>
	canvas {
		position: absolute;
		inset: 0;
		z-index: 1;
		width: 100%;
		height: 100%;
		opacity: 0;
		pointer-events: none;
	}
	canvas.running {
		opacity: 1;
	}
	button {
		position: absolute;
		z-index: 2;
		right: 0.45rem;
		bottom: 0.45rem;
		display: grid;
		place-items: center;
		width: 2rem;
		height: 2rem;
		border: 1px solid #a1b7ed54;
		border-radius: 50%;
		background: #101b31dc;
		color: #e1eeff;
	}
	button:focus-visible {
		outline: 2px solid #a9eefe;
		outline-offset: -3px;
	}
</style>
