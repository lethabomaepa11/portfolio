<script>
	let { pageData } = $props();
	const info = $derived(pageData.info);
</script>

<section class="mx-auto max-w-3xl py-16">
	<p class="eyebrow">{info.location}</p>
	<h1 class="mt-3 text-4xl font-semibold">About {info.name}</h1>
	<p class="my-6 text-xl">{info.headline}</p>
	<p class="leading-8">{info.about}</p>
	<h2 class="mt-10 text-2xl">{info.degree}</h2>
	<p class="mt-2 text-muted-foreground">{info.university} · Vanderbijlpark campus</p>
	<p class="mt-4 leading-8">{info.education}</p>
	<h2 class="mt-10 text-2xl">From university to enterprise software</h2>
	<p class="mt-4 leading-8">{info.growth}</p>
	<nav class="mt-8 flex flex-wrap gap-6 text-primary" aria-label="Background">
		<a href="/experience">Experience →</a><a href="/work/boxfusion">My work at Boxfusion →</a
		>{#if info.resume}<a href={info.resume}>View CV</a>{/if}
	</nav>
</section>
