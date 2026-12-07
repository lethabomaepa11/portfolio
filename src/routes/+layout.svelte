<script>
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import PortfolioSequence from '$lib/components/portfolio/PortfolioSequence.svelte';
	import QuickAccess from '$lib/components/portfolio/QuickAccess.svelte';
	import Footer from '$lib/custom_components/Footer.svelte';
	import ReusableSection from '$lib/components/portfolio/ReusableSection.svelte';
	import { pageKey } from '$lib/portfolio-builder.js';
	import ModeToggle from '$lib/custom_components/ModeToggle.svelte';
	import { Menu, X } from 'lucide-svelte';
	import { ModeWatcher } from 'mode-watcher';
	import '../app.css';

	let { children, data } = $props();
	let menuOpen = $state(false);
	const isEditor = $derived(/^\/editor(?:\/|$)/.test(page.url.pathname));

	const navigation = [
		{ label: 'Work', href: '/#professional-work' },
		{ label: 'Experience', href: '/#experience' },
		{ label: 'Projects', href: '/projects' },
		{ label: 'Skills', href: '/skills' },
		{ label: 'About', href: '/#about' },
		{ label: 'Contact', href: '/#contact' }
	];

	const design = $derived(isEditor ? null : data.data.design);
	const designPage = $derived(pageKey(page.url.pathname));
	let active = $state('');
	function updateSection() {
		active =
			navigation
				.filter((item) => item.href.includes('#'))
				.map((item) => ({
					href: item.href,
					top: document.getElementById(item.href.slice(2))?.getBoundingClientRect().top
				}))
				.filter((item) => item.top <= 130)
				.sort((a, b) => b.top - a.top)[0]?.href ?? '';
	}
	const isCurrent = (href) =>
		page.url.pathname === '/'
			? active === href
			: page.url.pathname === href || page.url.pathname.startsWith(href + '/');
</script>

<svelte:window
	onscroll={updateSection}
	onkeydown={(e) => {
		if (e.key === 'Escape') menuOpen = false;
	}}
/>
<ModeWatcher />
{#if !isEditor && !page.url.searchParams.has('studioCanvas')}
	<PortfolioSequence name={data.data.info.name} />
{/if}
<a class="skip-link" href="#main-content">Skip to main content</a>

{#if !isEditor}
	<header class="site-header">
		<div class="site-header__inner">
			<a
				class="brand"
				href={resolve('/')}
				aria-label="Lethabo Maepa - home"
				onclick={() => (menuOpen = false)}
			>
				<img class="brand__mark" src="/logo/mark.svg" width="46" height="33" alt="" />
				<span>
					<strong>{data.data.info.name}</strong>
					<small>Software Engineer</small>
				</span>
			</a>

			<nav class="desktop-navigation" aria-label="Primary navigation">
				{#each navigation as item (item.href)}
					<a href={resolve(item.href)} aria-current={isCurrent(item.href) ? 'page' : undefined}
						>{item.label}</a
					>
				{/each}
			</nav>

			<div class="site-header__actions">
				{#if !page.url.pathname.startsWith('/editor')}<QuickAccess
						portfolio={data.data}
						{navigation}
						closeMenu={() => (menuOpen = false)}
					/>{/if}
				<ModeToggle />
				<button
					type="button"
					class="menu-button"
					aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
					aria-expanded={menuOpen}
					onclick={() => (menuOpen = !menuOpen)}
				>
					{#if menuOpen}<X size={20} />{:else}<Menu size={20} />{/if}
				</button>
			</div>
		</div>

		{#if menuOpen}
			<nav class="mobile-navigation" aria-label="Mobile navigation">
				{#each navigation as item (item.href)}
					<a
						href={resolve(item.href)}
						aria-current={isCurrent(item.href) ? 'page' : undefined}
						onclick={() => (menuOpen = false)}
					>
						{item.label}
					</a>
				{/each}
			</nav>
		{/if}
	</header>
{/if}

<main
	id="main-content"
	class={isEditor ? undefined : 'site-main'}
	tabindex="-1"
	style:--portfolio-light-accent={design?.palette.light}
	style:--portfolio-dark-accent={design?.palette.dark}
>
	{@render children()}
	{#if designPage && designPage !== 'home'}
		{#each design?.pages[designPage] ?? [] as block (block.id)}
			<ReusableSection {block} topics={design.topics} />
		{/each}
	{/if}
</main>

{#if !isEditor}<Footer info={data.data.info} />{/if}

<style>
	.site-main {
		--font-heading: 'Oxanium', 'Segoe UI', system-ui, sans-serif;
		--portfolio-accent: var(--portfolio-light-accent, #075fc3);
	}
	:global(.dark) .site-main {
		--font-heading: 'Oxanium', 'Segoe UI', system-ui, sans-serif;
		--portfolio-accent: var(--portfolio-dark-accent, #80bbff);
	}
</style>
