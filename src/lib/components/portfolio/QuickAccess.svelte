<script>
	import { Search, X, UserRound } from 'lucide-svelte';
	import { toggleMode } from 'mode-watcher';
	let { portfolio, navigation, closeMenu } = $props();
	let dialog = $state(),
		input = $state();
	let overview = $state(false);
	let query = $state('');
	const info = $derived(portfolio?.info ?? {});
	const projects = $derived(portfolio?.caseStudies ?? []);
	const links = $derived(
		[
			...navigation,
			{ label: 'How I work', href: '/services' },
			{ label: 'Currently exploring', href: '/#ai' },
			...projects.map((p) => ({
				label: p.title,
				href: '/projects/' + p.slug,
				keywords: p.stack?.join(' ')
			})),
			{ label: 'View CV', href: info.resume },
			{ label: 'GitHub', href: info.github },
			{ label: 'LinkedIn', href: info.linkedin },
			{ label: 'Email Lethabo', href: info.email ? 'mailto:' + info.email : '' }
		].filter((l) => l.href)
	);
	const results = $derived(
		links.filter((l) =>
			(l.label + ' ' + (l.keywords ?? '')).toLowerCase().includes(query.trim().toLowerCase())
		)
	);
	function open(profile) {
		closeMenu();
		overview = profile;
		query = '';
		dialog.showModal();
		requestAnimationFrame(() => {
			if (!profile) input?.focus();
		});
	}
	function shortcut(e) {
		if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
			e.preventDefault();
			if (dialog.open) dialog.close();
			else open(false);
		}
	}
</script>

<svelte:window onkeydown={shortcut} />
<button data-part="quickaccess-inline-flex"
	class="inline-flex size-10 items-center justify-center rounded-lg hover:bg-muted"
	title="Quick overview"
	aria-label="Quick overview"
	onclick={() => open(true)}><UserRound size={18} /></button
>
<button data-part="quickaccess-inline-flex-2"
	class="inline-flex size-10 items-center justify-center rounded-lg hover:bg-muted"
	title="Search portfolio (Ctrl or ⌘ K)"
	aria-label="Search portfolio"
	onclick={() => open(false)}><Search size={18} /></button
>
<dialog data-part="quickaccess-m-auto"
	bind:this={dialog}
	aria-labelledby="quick-title"
	class="m-auto max-h-[85dvh] w-[min(92vw,32rem)] rounded-2xl border bg-background p-5 text-foreground shadow-xl backdrop:bg-black/60"
>
	<div data-part="quickaccess-mb-4" class="mb-4 flex items-center justify-between">
		<h2 data-part="quickaccess-text-xl" id="quick-title" class="text-xl font-semibold">
			{overview ? 'Quick overview' : 'Search portfolio'}
		</h2>
		<button data-part="quickaccess-p-2" aria-label="Close" class="p-2" onclick={() => dialog.close()}><X size={20} /></button>
	</div>
	{#if overview}
		<h3 data-part="quickaccess-font-bold" class="font-bold">{info.name}</h3>
		<p data-part="quickaccess-mt-1" class="mt-1 text-sm text-muted-foreground">
			{info.headline} · {info.location}
		</p>
		<p data-part="quickaccess-my-4" class="my-4 text-sm">
			{info.degree} · {info.university}
		</p>
		<p data-part="quickaccess-mb-4-2" class="mb-4 text-sm text-muted-foreground">
			{info.intro}
		</p>
		<h3 data-part="quickaccess-eyebrow" class="eyebrow">Selected projects</h3>
		{#each projects.slice(0, 3) as p (p.slug)}<a data-part="quickaccess-a"
				href={'/projects/' + p.slug}
				onclick={() => dialog.close()}>{p.title} →</a
			>{/each}
		<div data-part="quickaccess-mt-4" class="mt-4 flex flex-wrap gap-2 border-t pt-3 text-primary">
			{#if info.resume}<a data-part="quickaccess-a-2"
					href={info.resume}
					target="_blank"
					rel="noreferrer"
					onclick={() => dialog.close()}>View CV ↗</a
				>{/if}
			<a data-part="quickaccess-a-3" href="/#experience" onclick={() => dialog.close()}>Experience</a><a data-part="quickaccess-a-4"
				href="/#contact"
				onclick={() => dialog.close()}>Contact</a
			>
		</div>
	{:else}
		<input data-part="quickaccess-mb-3"
			type="search"
			bind:this={input}
			bind:value={query}
			aria-label="Search pages, projects and technologies"
			placeholder="Search pages, projects or technologies"
			class="mb-3 w-full rounded-lg border bg-background p-3"
			onkeydown={(e) => {
				if (e.key === 'Enter' && !e.isComposing)
					dialog.querySelector('.results a, .results button')?.click();
			}}
		/>
		<div data-part="quickaccess-results" class="results">
			{#each results as item (item.href)}<a data-part="quickaccess-a-5" href={item.href} onclick={() => dialog.close()}
					>{item.label}</a
				>{/each}
			{#if 'quick overview'.includes(query.toLowerCase())}<button data-part="quickaccess-button" onclick={() => (overview = true)}
					>Quick overview</button
				>{/if}
			{#if 'toggle theme'.includes(query.toLowerCase())}<button data-part="quickaccess-button-2"
					onclick={() => {
						toggleMode();
						dialog.close();
					}}>Toggle theme</button
				>{/if}
			{#if !results.length && !['quick overview', 'toggle theme'].some( (v) => v.includes(query.toLowerCase()) )}<p data-part="quickaccess-p"
					role="status"
				>
					No results. Try a project name or skill.
				</p>{/if}
		</div>
	{/if}
</dialog>

<style>
	dialog a,
	.results button {
		display: block;
		padding: 0.75rem;
		border-radius: 0.5rem;
		font-size: 0.9rem;
	}
	.results button {
		width: 100%;
		text-align: left;
	}
	dialog a:hover,
	.results button:hover {
		background: var(--muted);
	}
</style>
