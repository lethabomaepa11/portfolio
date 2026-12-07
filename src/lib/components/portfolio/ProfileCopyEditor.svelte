<script>
	import { onMount } from 'svelte';
	import { ChevronDown } from 'lucide-svelte';
	import Button from '$lib/components/ui/button/button.svelte';

	let loaded = $state(false);
	let entry = $state(null);
	let draft = $state({ headline: '', about: '' });
	let defaultCopy = $state(null);
	let pending = $state(false);
	let failed = $state(false);
	let feedback = $state('');
	const same = (a, b) => a?.headline === b?.headline && a?.about === b?.about;
	const dirty = $derived(entry && !same(entry.draft, draft));
	const current = $derived(entry?.published ?? defaultCopy);

	function accept(result) {
		entry = result;
		draft = { ...result.draft };
	}

	export function canLeave() {
		return !pending && (!dirty || window.confirm('Leave without saving your profile draft?'));
	}

	async function load(signal) {
		feedback = '';
		failed = false;
		pending = true;
		try {
			const response = await fetch('/api/editor/profile', { signal });
			const result = await response.json();
			if (!response.ok) throw new Error(result.error || 'Could not load profile copy.');
			loaded = true;
			defaultCopy = result.defaultCopy ?? null;
			if (result.configured) accept(result.entry);
		} catch (error) {
			if (!signal?.aborted) {
				failed = true;
				feedback = error.message;
			}
		} finally {
			if (!signal?.aborted) pending = false;
		}
	}

	onMount(() => {
		const controller = new AbortController();
		void load(controller.signal);
		return () => controller.abort();
	});

	async function save(action) {
		if (!entry || pending || (action !== 'save' && dirty)) return;
		if (
			action === 'publish' &&
			!window.confirm('Show this saved headline and About text on your public portfolio?')
		)
			return;
		if (
			action === 'restore' &&
			!window.confirm(
				'Restore the original public headline and About text? Your draft will be kept.'
			)
		)
			return;
		pending = true;
		failed = false;
		feedback = '';
		try {
			const response = await fetch('/api/editor/profile', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					action,
					revision: entry.revision,
					...(action === 'save' ? { draft } : {})
				})
			});
			const result = await response.json();
			if (!response.ok) throw new Error(result.error || 'Could not save profile copy.');
			accept(result.entry);
			feedback = {
				save: 'Draft saved. Your public portfolio hasn’t changed.',
				publish: 'Your saved headline and About text are now public.',
				restore: 'Original public copy restored. Your draft is still saved.'
			}[action];
		} catch (error) {
			failed = true;
			feedback = error.message;
		} finally {
			pending = false;
		}
	}
</script>

<details class="studio-card studio-fold" open>
	<summary>
		<span>Headline &amp; About<small>Save privately, publish when ready</small></span>
		<ChevronDown size={16} aria-hidden="true" />
	</summary>
	<div class="studio-card__pad space-y-4">
		{#if entry}
			<form
				class="space-y-4"
				onsubmit={(event) => {
					event.preventDefault();
					void save('save');
				}}
			>
				<p class="text-sm text-muted-foreground">
					Saving a draft won’t change your public portfolio or CV.
				</p>
				<div>
					<label for="headline" class="mb-1.5 block text-sm font-medium">Headline</label>
					<input
						id="headline"
						maxlength="160"
						disabled={pending}
						bind:value={draft.headline}
						class="w-full rounded-lg border border-border bg-background p-3 text-sm"
					/>
				</div>
				<div>
					<label for="about" class="mb-1.5 block text-sm font-medium">About</label>
					<textarea
						id="about"
						maxlength="4000"
						rows="5"
						disabled={pending}
						bind:value={draft.about}
						class="w-full rounded-lg border border-border bg-background p-3 text-sm"></textarea>
				</div>
				<div class="flex flex-wrap gap-2">
					<Button type="submit" disabled={pending || !dirty}>Save draft</Button>
					<Button
						type="button"
						variant="outline"
						onclick={() => save('publish')}
						disabled={pending ||
							dirty ||
							!draft.headline.trim() ||
							!draft.about.trim() ||
							same(entry.draft, current)}
					>
						Publish saved draft
					</Button>
					{#if entry.published}
						<Button
							type="button"
							variant="ghost"
							disabled={pending || dirty}
							onclick={() => save('restore')}
						>
							Restore original public copy
						</Button>
					{/if}
				</div>
			</form>
			{#if current}
				<details class="rounded-lg border border-border p-3 text-sm">
					<summary class="cursor-pointer font-medium">Currently on your portfolio</summary>
					<p class="mt-3 font-medium">{current.headline}</p>
					<p class="mt-1 whitespace-pre-line text-muted-foreground">{current.about}</p>
				</details>
			{/if}
		{:else if loaded}
			<p class="text-sm text-muted-foreground">
				Apply the profile copy migration to edit and publish your headline and About text. The
				current public copy hasn’t changed.
			</p>
		{:else if pending}
			<p role="status" class="text-sm text-muted-foreground">Loading profile copy…</p>
		{:else if failed}
			<Button type="button" variant="outline" onclick={() => load()}>Retry</Button>
		{/if}
		{#if feedback}
			<p role={failed ? 'alert' : 'status'} class="text-sm">{feedback}</p>
		{/if}
	</div>
</details>
