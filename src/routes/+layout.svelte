<script>
	import HiringPeek from '$lib/components/portfolio/HiringPeek.svelte';
	import { partStyleTag } from '$lib/part-styles.js';
	import { page } from '$app/state';
	import { setContext } from 'svelte';
	import { canvasContext, connectPortfolioCanvas } from '$lib/portfolio-canvas.js';
	import { resolve } from '$app/paths';
	import PortfolioSequence from '$lib/components/portfolio/PortfolioSequence.svelte';
	import QuickAccess from '$lib/components/portfolio/QuickAccess.svelte';
	import Footer from '$lib/custom_components/Footer.svelte';
	import ReusableSection from '$lib/components/portfolio/ReusableSection.svelte';
	import { pageKey, routeLayers, sectionChildren, sectionsFor } from '$lib/portfolio-builder.js';
	import PortfolioBlockFrame from '$lib/components/portfolio/PortfolioBlockFrame.svelte';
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

	let canvasDraft = $state(null);
	const design = $derived(
		canvasDraft && canvasDraft.channel === data.canvasChannel
			? canvasDraft.value
			: isEditor
				? null
				: data.data.design
	);
	const inCanvas = $derived(Boolean(data.canvasChannel));
	setContext(canvasContext, {
		get design() {
			return design;
		},
		get portfolio() {
			return data.data;
		},
		get active() {
			return inCanvas;
		}
	});
	$effect(() => {
		const channel = data.canvasChannel;
		if (!channel) return;
		return connectPortfolioCanvas({
			channel,
			update: (draft) => {
				canvasDraft = { channel, value: draft };
			}
		});
	});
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
<svelte:head
	>{#if !isEditor && design?.parts}{@html partStyleTag(design.parts)}{/if}</svelte:head
>
{#if !inCanvas}<ModeWatcher />{/if}
{#if !inCanvas && !isEditor && !page.url.searchParams.has('studioCanvas')}
	<PortfolioSequence name={data.data.info.name} />
{/if}
<a data-part="site-skip-link" class="skip-link" href="#main-content">Skip to main content</a>

{#if !isEditor}
	<header data-part="site-site-header" class="site-header">
		<div data-part="site-site-header--inner" class="site-header__inner">
			<a
				data-part="site-brand"
				class="brand"
				href={resolve('/')}
				aria-label="Lethabo Maepa - home"
				onclick={() => (menuOpen = false)}
			>
				<img
					data-part="site-brand--mark"
					class="brand__mark"
					src="/logo/mark.svg"
					width="46"
					height="33"
					alt=""
				/>
				<span data-part="site-span">
					<strong data-part="site-strong">{data.data.info.name}</strong>
					<small data-part="site-small">Software Engineer</small>
				</span>
			</a>

			<nav
				data-part="site-desktop-navigation"
				class="desktop-navigation"
				aria-label="Primary navigation"
			>
				{#each navigation as item (item.href)}
					<a
						data-part="site-a"
						href={resolve(item.href)}
						aria-current={isCurrent(item.href) ? 'page' : undefined}>{item.label}</a
					>
				{/each}
			</nav>

			<div data-part="site-site-header--actions" class="site-header__actions">
				{#if !page.url.pathname.startsWith('/editor')}<QuickAccess
						portfolio={data.data}
						{navigation}
						closeMenu={() => (menuOpen = false)}
					/>{/if}
				<ModeToggle />
				<button
					data-part="site-menu-button"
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
			<nav
				data-part="site-mobile-navigation"
				class="mobile-navigation"
				aria-label="Mobile navigation"
			>
				{#each navigation as item (item.href)}
					<a
						data-part="site-a-2"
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
	data-part="site-main"
	id="main-content"
	class={isEditor ? undefined : 'site-main'}
	tabindex="-1"
	style:--portfolio-light-accent={design?.palette.light}
	style:--portfolio-dark-accent={design?.palette.dark}
>
	{#if designPage && designPage !== 'home' && !isEditor && !Object.hasOwn(routeLayers, designPage)}
		{@const blocks = sectionsFor(design, designPage)}
		{#each sectionChildren(blocks) as block (block.id)}
			<PortfolioBlockFrame {block} canvas={inCanvas}>
				{#if block.type === 'page-content'}
					{@render children()}
				{:else}
					<ReusableSection
						{block}
						{blocks}
						canvas={inCanvas}
						topics={design?.topics}
						pageData={data.data}
					/>
				{/if}
			</PortfolioBlockFrame>
		{/each}
	{:else}
		{@render children()}
	{/if}
</main>

{#if !isEditor}<HiringPeek
		settings={design?.hiringPrompt}
		resume={data.data.info.resume}
		preview={inCanvas}
		blocked={menuOpen || page.url.pathname === '/contact'}
	/><Footer info={data.data.info} />{/if}

<style>
	:global(html[data-portfolio-canvas] [data-part-selected]) {
		outline: 2px solid #d97706 !important;
		outline-offset: 2px;
	}
	:global(html[data-portfolio-canvas] [data-portfolio-block]) {
		cursor: crosshair;
	}
	:global(html[data-portfolio-canvas] [data-portfolio-block]:hover) {
		outline: 1px dashed #2778ff;
		outline-offset: -1px;
	}
	:global(html[data-portfolio-canvas] [data-portfolio-selected]) {
		outline: 2px solid #2778ff !important;
		outline-offset: -2px;
	}
	:global(html[data-portfolio-canvas] [data-portfolio-drop]) {
		box-shadow: inset 0 3px 0 #2778ff;
	}
	:global(button[data-portfolio-grip]) {
		position: fixed;
		z-index: 100;
		padding: 0.3rem 0.55rem;
		border-radius: 0.35rem;
		background: #1458c7;
		color: #fff;
		font:
			600 0.68rem/1.4 system-ui,
			sans-serif;
		cursor: grab;
		user-select: none;
	}
	:global(button[data-portfolio-grip]:active) {
		cursor: grabbing;
	}
	.site-main {
		--font-heading: 'Oxanium', 'Segoe UI', system-ui, sans-serif;
		--portfolio-accent: var(--portfolio-light-accent, #075fc3);
	}
	:global(.dark) .site-main {
		--font-heading: 'Oxanium', 'Segoe UI', system-ui, sans-serif;
		--portfolio-accent: var(--portfolio-dark-accent, #80bbff);
	}
</style>
