<script>
	import { page } from '$app/state';
	import Button from '$lib/components/ui/button/button.svelte';
	import ModeToggle from '$lib/custom_components/ModeToggle.svelte';
	import { auth } from '$lib/state.svelte';
	import { ArrowUpRight, ChevronLeft, LockKeyhole, LogOut, PanelTop } from 'lucide-svelte';
	import { onMount, tick } from 'svelte';
	import './workspace.css';

	let { children } = $props();
	let password = $state('');
	let signInKey = $state();
	let checking = $state(true);
	let busy = $state(false);
	let message = $state('');
	const detailPage = $derived(page.url.pathname.replace(/\/+$/, '') !== '/editor');

	onMount(() => {
		let alive = true;
		try {
			localStorage.removeItem('a');
		} catch {
			/* Storage is optional. */
		}
		fetch('/api/auth', { cache: 'no-store' })
			.then((response) => {
				if (alive) auth.isAuthenticated = response.ok;
			})
			.catch(() => {
				if (alive) auth.isAuthenticated = false;
			})
			.finally(() => {
				if (alive) checking = false;
			});
		return () => {
			alive = false;
		};
	});

	async function signIn(event) {
		event.preventDefault();
		if (!password || busy) return;
		busy = true;
		message = '';
		try {
			const response = await fetch('/api/auth', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ key: password })
			});
			const result = await response.json().catch(() => ({}));
			if (response.ok && result.success) {
				password = '';
				auth.isAuthenticated = true;
			} else if (response.status === 429) {
				message = 'Too many attempts. Wait a moment and try again.';
			} else if (response.status === 401 || response.status === 403) {
				message = 'That access key didn’t match.';
			} else {
				message = 'Sign-in is unavailable right now. Try again shortly.';
			}
		} catch {
			message = 'Could not connect. Check your connection and try again.';
		} finally {
			busy = false;
		}
	}

	async function signOut() {
		if (busy) return;
		busy = true;
		message = '';
		try {
			const response = await fetch('/api/auth', { method: 'DELETE' });
			if (!response.ok && response.status !== 401) throw new Error('Sign-out failed');
			auth.isAuthenticated = false;
		} catch {
			message = 'Could not sign out. Try again before leaving this computer.';
		} finally {
			busy = false;
		}
		if (!auth.isAuthenticated) {
			await tick();
			signInKey?.focus();
		}
	}
</script>

<svelte:head>
	<meta name="robots" content="noindex, nofollow" />
	<link rel="stylesheet" href="https://unpkg.com/trix@2.1.15/dist/trix.css" />
	<script src="https://unpkg.com/trix@2.1.15/dist/trix.umd.min.js"></script>
</svelte:head>

<div class="studio">
	{#if checking}
		<div class="studio-gate">
			<p class="studio-card studio-gate__loading" role="status">Checking your session…</p>
		</div>
	{:else if !auth.isAuthenticated}
		<div class="studio-gate">
			<section class="studio-gate__frame" aria-labelledby="editor-access-heading">
				<div class="studio-gate__brand">
					<span class="studio-kicker">Private workspace</span>
					<p class="studio-gate__headline">Your portfolio,<br />behind the scenes.</p>
					<p>Manage your CV, projects and posts in one place.</p>
				</div>
				<form class="studio-gate__form" onsubmit={signIn}>
					<span class="studio-lock"><LockKeyhole size={20} aria-hidden="true" /></span>
					<h1 id="editor-access-heading">Editor access</h1>
					<p>Sign in with your portfolio editor key.</p>
					<label for="studio-key">Access key</label>
					<input
						id="studio-key"
						type="password"
						autocomplete="current-password"
						bind:this={signInKey}
						bind:value={password}
						disabled={busy}
						required
					/>
					{#if message}<p class="studio-error" role="alert">{message}</p>{/if}
					<Button type="submit" class="w-full" disabled={busy || !password}
						>{busy ? 'Signing in…' : 'Sign in'}</Button
					>
				</form>
			</section>
		</div>
	{:else}
		{#if message}<p class="studio-session-error studio-error" role="alert">{message}</p>{/if}
		<div class="studio-detail-nav" aria-label="Editor session actions" role="group">
			{#if detailPage}
				<a href="/editor"><ChevronLeft size={17} aria-hidden="true" /> Back to workspace</a>
			{/if}
			<button class="studio-tool studio-sign-out" type="button" onclick={signOut} disabled={busy}>
				<LogOut size={16} aria-hidden="true" />
				{busy ? 'Signing out…' : 'Sign out'}
			</button>
		</div>
		{@render children()}
	{/if}
	<footer class="studio-footer" aria-label="Editor utilities">
		<div class="studio-footer__inner">
			<a class="studio-brand" href="/editor" aria-label="Portfolio Studio dashboard">
				<span class="studio-brand__mark"><PanelTop size={19} aria-hidden="true" /></span>
				<span><strong>Portfolio Studio</strong><small>Lethabo Maepa</small></span>
			</a>
			<div class="studio-tools">
				<a class="studio-tool" href="/" aria-label="View public portfolio"
					><ArrowUpRight size={17} aria-hidden="true" /><span>View site</span></a
				>
				<ModeToggle />
			</div>
		</div>
	</footer>
</div>
