<script>
	import { onMount, untrack } from 'svelte';
	import { Plus, Save, Globe, EyeOff, X } from 'lucide-svelte';
	import Button from '$lib/components/ui/button/button.svelte';

	const types = [
		{ id: 'work', label: 'Work' },
		{ id: 'experience', label: 'Experience' }
	];
	let { initialKind = 'work' } = $props();
	let kind = $state(untrack(() => initialKind === 'experience' ? 'experience' : 'work'));
	let entries = $state({ work: [], experience: [] });
	let selected = $state(null);
	let draft = $state(null);
	let id = $state('');
	let baseline = $state('');
	let configured = $state(false);
	let loading = $state(true);
	let busy = $state(false);
	let notice = $state('');
	let error = $state('');
	let confirmAction = $state('');
	const dirty = $derived(Boolean(draft && JSON.stringify(draft) !== baseline));
	const records = $derived(entries[kind] ?? []);
	const validId = $derived(id.length <= 64 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id));

	onMount(() => {
		void load();
	});
	async function load() {
		loading = true;
		error = '';
		try {
			const response = await fetch('/api/editor/content', { cache: 'no-store' });
			const body = await response.json();
			if (!response.ok) throw new Error(body.error || 'Could not load content.');
			configured = body.configured;
			entries = body.entries ?? { work: [], experience: [] };
			if (configured) select(entries[kind]?.[0] ?? null);
		} catch (e) {
			error = e.message || 'Could not load content.';
		} finally {
			loading = false;
		}
	}

	export function canLeave() {
		return protectDraft();
	}

	function protectDraft() {
		return !busy && (!dirty || window.confirm('Leave this entry without saving the draft?'));
	}

	function select(row) {
		selected = row;
		id = row?.id ?? '';
		draft = row ? JSON.parse(JSON.stringify(row.draft)) : null;
		if (draft && kind === 'work' && !Array.isArray(draft.contributions)) draft.contributions = [];
		if (draft && kind === 'experience' && !Array.isArray(draft.links)) draft.links = [];
		baseline = JSON.stringify(draft);
		confirmAction = '';
	}

	function changeKind(next) {
		if (kind === next || !protectDraft()) return;
		kind = next;
		notice = '';
		error = '';
		select(entries[next]?.[0] ?? null);
	}

	function newEntry() {
		if (!protectDraft()) return;
		select(null);
		notice = '';
		error = '';
		const common = { title: '', organization: '', dates: '', sortOrder: 100 };
		draft =
			kind === 'work'
				? { ...common, role: '', summary: '', contributions: [] }
				: { ...common, category: 'Employment', description: '', proof: '', links: [] };
		baseline = JSON.stringify(draft);
	}

	function renderStatus(row) {
		if (!row.published) return 'Private draft';
		return JSON.stringify(row.draft) === JSON.stringify(row.published)
			? 'Published'
			: 'Published · draft changes';
	}

	async function commit(action) {
		if (busy) return;
		busy = true;
		error = '';
		notice = '';
		confirmAction = '';
		try {
			const response = await fetch('/api/editor/content', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					kind,
					id,
					action,
					updatedAt: selected?.updated_at,
					...(action === 'create' || action === 'save' ? { draft } : {})
				})
			});
			const body = await response.json();
			if (!response.ok || !body.entry) throw new Error(body.error || 'Could not save the entry.');
			entries[kind] = [body.entry, ...entries[kind].filter((item) => item.id !== id)];
			select(body.entry);
			notice =
				action === 'publish'
					? 'Published to your public portfolio.'
					: action === 'unpublish'
						? 'Removed from the public portfolio. Your draft is still saved.'
						: 'Draft saved. The public version has not changed.';
		} catch (e) {
			error = e.message || 'Could not save the entry.';
		} finally {
			busy = false;
		}
	}
</script>

{#if loading}
	<p class="studio-card studio-card__pad text-sm text-muted-foreground" role="status">
		Loading your work and experience…
	</p>
{:else if !configured}
	<div class="studio-card studio-card__pad space-y-3">
		<h2 class="text-lg font-semibold">
			{error ? 'Could not load content' : 'Connect the content tables'}
		</h2>
		<p class="text-sm text-muted-foreground" role={error ? 'alert' : undefined}>
			{error ||
				'Apply the Work and Experience migration in Supabase to enable editing. The reviewed portfolio copy stays visible until setup is complete.'}
		</p>
		<Button variant="outline" onclick={load}>Check again</Button>
	</div>
{:else}
	<div class="studio-stack">
		<div class="studio-card studio-card__pad flex flex-wrap items-center justify-between gap-3">
			<div class="flex gap-1" role="group" aria-label="Content type">
				{#each types as type (type.id)}
					<Button
						variant={kind === type.id ? 'default' : 'ghost'}
						aria-pressed={kind === type.id}
						disabled={busy}
						onclick={() => changeKind(type.id)}>{type.label}</Button
					>
				{/each}
			</div>
			<Button variant="outline" data-part="workspace-dashboard-action" data-record={kind === 'work' ? 'content-new-case-study' : 'content-new-experience'} disabled={busy} onclick={newEntry}
				><Plus size={16} /> New {kind === 'work' ? 'case study' : 'experience'}</Button
			>
		</div>
		<div class="grid min-w-0 gap-3 lg:grid-cols-[minmax(13rem,0.75fr)_minmax(0,2fr)]">
			<div class="studio-card studio-card__pad min-w-0">
				<h2 class="mb-3 text-sm font-semibold">
					{kind === 'work' ? 'Case studies' : 'Timeline entries'}
					<span class="text-muted-foreground">({records.length})</span>
				</h2>
				<div class="grid gap-2">
					{#each records as row (row.id)}
						<button
							type="button"
							class="rounded-lg border p-2.5 text-left text-sm hover:bg-muted {selected?.id ===
							row.id
								? 'border-primary/30 bg-primary/10'
								: ''}"
							aria-current={selected?.id === row.id ? 'true' : undefined}
							disabled={busy}
							onclick={() => {
								if (selected?.id !== row.id && protectDraft()) {
									notice = '';
									error = '';
									select(row);
								}
							}}
						>
							<strong class="block break-words">{row.draft.title}</strong>
							<span class="mt-0.5 block text-xs text-muted-foreground">{renderStatus(row)}</span>
						</button>
					{:else}
						<p class="text-sm text-muted-foreground">No entries yet.</p>
					{/each}
				</div>
			</div>
			{#if draft}
				<form
					class="studio-card studio-card__pad min-w-0 space-y-4"
					onsubmit={(e) => {
						e.preventDefault();
						void commit(selected ? 'save' : 'create');
					}}
					aria-busy={busy}
				>
					<div class="flex flex-wrap items-center justify-between gap-2">
						<h2 class="text-lg font-semibold">{selected ? 'Edit draft' : 'New draft'}</h2>
						<span class="studio-pill">{selected ? renderStatus(selected) : 'Not saved'}</span>
					</div>
					<p class="text-sm text-muted-foreground">
						Saving stays private. Only publish copy you’re allowed to share.
					</p>
					<div class="grid gap-3 sm:grid-cols-2">
						<label class="grid gap-1 text-sm font-medium sm:col-span-2"
							>Title<input
								class="rounded-md border bg-background p-2.5"
								required
								maxlength="120"
								bind:value={draft.title}
								disabled={busy}
							/></label
						>
						{#if !selected}<label class="grid gap-1 text-sm font-medium sm:col-span-2"
								>{kind === 'work' ? 'URL slug' : 'Identifier'}<input
									class="rounded-md border bg-background p-2.5"
									placeholder="e.g. software-delivery"
									required
									maxlength="64"
									autocapitalize="none"
									bind:value={id}
									disabled={busy}
								/><small class="text-muted-foreground"
									>Use lowercase letters, numbers and hyphens. This stays fixed after saving.</small
								></label
							>{/if}
						<label class="grid gap-1 text-sm font-medium"
							>Organization<input
								class="rounded-md border bg-background p-2.5"
								maxlength="120"
								bind:value={draft.organization}
								disabled={busy}
							/></label
						>
						<label class="grid gap-1 text-sm font-medium"
							>Dates<input
								class="rounded-md border bg-background p-2.5"
								maxlength="90"
								bind:value={draft.dates}
								disabled={busy}
							/></label
						>
						{#if kind === 'work'}
							<label class="grid gap-1 text-sm font-medium"
								>Role<input
									class="rounded-md border bg-background p-2.5"
									maxlength="120"
									bind:value={draft.role}
									disabled={busy}
								/></label
							>
						{:else}
							<label class="grid gap-1 text-sm font-medium"
								>Category<input
									class="rounded-md border bg-background p-2.5"
									maxlength="80"
									bind:value={draft.category}
									disabled={busy}
								/></label
							>
						{/if}
						<label class="grid gap-1 text-sm font-medium"
							>Sort order<input
								class="rounded-md border bg-background p-2.5"
								type="number"
								min="0"
								max="9999"
								bind:value={draft.sortOrder}
								disabled={busy}
							/><small class="text-muted-foreground">Lower numbers come first.</small></label
						>
					</div>
					{#if kind === 'work'}
						<label class="grid gap-1 text-sm font-medium"
							>Summary<textarea
								class="rounded-md border bg-background p-2.5"
								rows="4"
								maxlength="900"
								bind:value={draft.summary}
								disabled={busy}></textarea></label
						>
						<div class="grid gap-2">
							<div class="flex flex-wrap items-center justify-between gap-2">
								<h3 class="text-sm font-semibold">Contributions</h3>
								<Button
									type="button"
									variant="outline"
									size="sm"
									disabled={busy || draft.contributions.length >= 12}
									onclick={() => draft.contributions.push({ title: '', detail: '' })}
									><Plus size={15} /> Add contribution</Button
								>
							</div>
							{#each draft.contributions as item, index (index)}
								<div class="grid gap-2 rounded-lg border p-3">
									<label class="grid gap-1 text-sm"
										>Contribution title<input
											class="rounded-md border bg-background p-2.5"
											required
											maxlength="120"
											bind:value={item.title}
											disabled={busy}
										/></label
									>
									<label class="grid gap-1 text-sm"
										>Detail<textarea
											class="rounded-md border bg-background p-2.5"
											required
											rows="3"
											maxlength="2000"
											bind:value={item.detail}
											disabled={busy}></textarea></label
									>
									<button
										class="justify-self-start text-sm text-destructive"
										type="button"
										disabled={busy}
										onclick={() => draft.contributions.splice(index, 1)}
										><X size={14} class="inline" /> Remove contribution</button
									>
								</div>
							{/each}
						</div>
					{:else}
						<label class="grid gap-1 text-sm font-medium"
							>Description<textarea
								class="rounded-md border bg-background p-2.5"
								rows="4"
								maxlength="1800"
								bind:value={draft.description}
								disabled={busy}></textarea></label
						>
						<label class="grid gap-1 text-sm font-medium"
							>Supporting detail <span class="font-normal text-muted-foreground">(optional)</span
							><textarea
								class="rounded-md border bg-background p-2.5"
								rows="3"
								maxlength="800"
								bind:value={draft.proof}
								disabled={busy}></textarea></label
						>
						<div class="grid gap-2">
							<div class="flex flex-wrap items-center justify-between gap-2">
								<h3 class="text-sm font-semibold">Public links</h3>
								<Button
									type="button"
									variant="outline"
									size="sm"
									disabled={busy || draft.links.length >= 8}
									onclick={() => draft.links.push({ label: '', url: '' })}
									><Plus size={15} /> Add link</Button
								>
							</div>
							{#each draft.links as item, index (index)}
								<div class="grid gap-2 rounded-lg border p-3">
									<label class="grid gap-1 text-sm"
										>Label<input
											class="rounded-md border bg-background p-2.5"
											required
											maxlength="80"
											bind:value={item.label}
											disabled={busy}
										/></label
									>
									<label class="grid gap-1 text-sm"
										>HTTPS link<input
											class="rounded-md border bg-background p-2.5"
											type="url"
											required
											maxlength="450"
											bind:value={item.url}
											disabled={busy}
										/></label
									>
									<button
										class="justify-self-start text-sm text-destructive"
										type="button"
										disabled={busy}
										onclick={() => draft.links.splice(index, 1)}
										><X size={14} class="inline" /> Remove link</button
									>
								</div>
							{/each}
						</div>
					{/if}
					{#if error}<p class="text-sm text-destructive" role="alert">{error}</p>{/if}
					{#if notice}<p class="text-sm text-muted-foreground" role="status">{notice}</p>{/if}
					<div class="flex flex-wrap gap-2 border-t pt-4">
						<Button
							type="submit"
							disabled={busy || !draft.title.trim() || !validId || (selected && !dirty)}
							><Save size={16} /> Save draft</Button
						>
						{#if selected}
							<Button
								type="button"
								variant="outline"
								disabled={busy || dirty}
								onclick={() => (confirmAction = 'publish')}
								><Globe size={16} /> Publish saved draft</Button
							>
							{#if selected.published}<Button
									type="button"
									variant="ghost"
									disabled={busy || dirty}
									onclick={() => (confirmAction = 'unpublish')}
									><EyeOff size={16} /> Unpublish</Button
								>{/if}
						{/if}
					</div>
					{#if confirmAction}
						<div class="rounded-lg border p-3 text-sm" role="alert">
							<p>
								{confirmAction === 'publish'
									? 'Make this saved draft visible to anyone visiting the portfolio?'
									: 'Remove this entry from the public portfolio? The draft will remain in the editor.'}
							</p>
							<div class="mt-2 flex flex-wrap gap-2">
								<Button type="button" onclick={() => commit(confirmAction)}
									>{confirmAction === 'publish' ? 'Confirm publish' : 'Confirm unpublish'}</Button
								>
								<Button type="button" variant="ghost" onclick={() => (confirmAction = '')}
									>Cancel</Button
								>
							</div>
						</div>
					{/if}
				</form>
			{:else}
				<div class="studio-card studio-card__pad text-sm text-muted-foreground">
					Select a record or create a draft.
				</div>
			{/if}
		</div>
	</div>
{/if}
