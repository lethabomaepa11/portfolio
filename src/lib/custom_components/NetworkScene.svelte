<script>
	let { caseStudyCount = 0, skillGroupCount = 0 } = $props();
	const nodes = [
		{ x: 12, y: 23, delay: 0 },
		{ x: 31, y: 72, delay: 0.8 },
		{ x: 52, y: 35, delay: 1.4 },
		{ x: 72, y: 67, delay: 0.4 },
		{ x: 89, y: 22, delay: 1.9 }
	];
</script>

<div class="engineering-atmosphere" aria-hidden="true">
	<div class="engineering-atmosphere__glow"></div>
	<svg viewBox="0 0 100 100" preserveAspectRatio="none" class="engineering-atmosphere__map">
		<path d="M12 23 L52 35 L89 22" />
		<path d="M12 23 L31 72 L72 67 L89 22" />
		<path d="M31 72 L52 35 L72 67" />
		{#each nodes as node (`${node.x}-${node.y}`)}
			<circle cx={node.x} cy={node.y} r="0.8" style={`--node-delay:${node.delay}s`} />
		{/each}
	</svg>
	<div class="engineering-atmosphere__readout">
		<span>{caseStudyCount} case studies</span>
		<span>{skillGroupCount} capability groups</span>
	</div>
</div>
