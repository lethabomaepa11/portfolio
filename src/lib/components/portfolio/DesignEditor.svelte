<script>
	import { onMount } from 'svelte';
	import { ArrowDown, ArrowUp, GripVertical } from 'lucide-svelte';
	import Button from '$lib/components/ui/button/button.svelte';
	import {
		defaultPalette,
		moveSection,
		newSection,
		pageRegistry,
		sectionRegistry
	} from '$lib/portfolio-builder.js';
	import ReusableSection from './ReusableSection.svelte';

	let draft = $state(null);
	let entry = $state(null);
	let pageId = $state('home');
	let selectedId = $state('exploring');
	let addType = $state('text');
	let dragged = $state(-1);
	let busy = $state(false);
	let notice = $state('');
	let error = $state('');
	let snapshot = $state('');
	let configured = $state(false);
	let previewMode = $state('light');
	const blocks = $derived(draft?.pages[pageId] ?? []);
	const selected = $derived(blocks.find((block) => block.id === selectedId));
	const dirty = $derived(draft && JSON.stringify(draft) !== snapshot);
	const available = $derived(
		Object.entries(sectionRegistry).filter(
			([type, spec]) =>
				!spec.native || (pageId === 'home' && !blocks.some((block) => block.type === type))
		)
	);

	export function canLeave() {
		return !busy && (!dirty || window.confirm('Leave without saving your design draft?'));
	}
	function useDraft(value) {
		draft = value;
		snapshot = JSON.stringify(value);
	}
	async function load(signal) {
		busy = true;
		error = '';
		try {
			const response = await fetch('/api/editor/design', { signal });
			const result = await response.json();
			if (!response.ok) throw new Error(result.error || 'Could not load your design.');
			configured = result.configured;
			entry = result.entry ?? null;
			useDraft(entry?.draft ?? result.preview);
		} catch (cause) {
			if (!signal?.aborted) error = cause.message;
		} finally {
			if (!signal?.aborted) busy = false;
		}
	}
	onMount(() => {
		const controller = new AbortController();
		void load(controller.signal);
		return () => controller.abort();
	});

	function changePage(event) {
		pageId = event.currentTarget.value;
		selectedId = draft.pages[pageId]?.[0]?.id ?? '';
		addType = 'text';
		dragged = -1;
	}
	function addSection() {
		const id = crypto.randomUUID();
		draft.pages[pageId] = [...blocks, newSection(addType, id)];
		selectedId = id;
		if (sectionRegistry[addType].native) addType = 'text';
	}
	function removeSection(index) {
		if (sectionRegistry[blocks[index].type].required) return;
		const removed = blocks[index];
		draft.pages[pageId] = blocks.filter((_, i) => i !== index);
		if (selectedId === removed.id) selectedId = draft.pages[pageId][0]?.id ?? '';
	}
	function move(from, to) {
		draft.pages[pageId] = moveSection(blocks, from, to);
	}
	function dragStart(event, index) {
		dragged = index;
		event.dataTransfer.effectAllowed = 'move';
		event.dataTransfer.setData('text/plain', String(index));
	}
	function dragOver(event) {
		if (dragged >= 0) event.preventDefault();
	}
	function drop(event, to) {
		if (dragged < 0) return;
		event.preventDefault();
		move(dragged, to);
		dragged = -1;
	}
	async function persist(action) {
		if (!entry || busy || (action !== 'save' && dirty)) return;
		if (
			action === 'publish' &&
			!window.confirm('Publish the saved layout, topics, and colors to your portfolio?')
		)
			return;
		if (
			action === 'restore' &&
			!window.confirm('Restore the original public design and keep your saved draft?')
		)
			return;
		busy = true;
		notice = '';
		error = '';
		try {
			const response = await fetch('/api/editor/design', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					action,
					revision: entry.revision,
					...(action === 'save' ? { draft } : {})
				})
			});
			const result = await response.json();
			if (!response.ok) throw new Error(result.error || 'Could not save your design.');
			entry = result.entry;
			useDraft(entry.draft);
			notice = {
				save: 'Design draft saved. Your public portfolio hasn’t changed.',
				publish: 'Your saved design is now public.',
				restore: 'Original public design restored. Your draft is still saved.'
			}[action];
		} catch (cause) {
			error = cause.message;
		} finally {
			busy = false;
		}
	}
</script>

{#if draft}
	<div class="designer">
		{#if !configured}
			<p role="status" class="setup">
				Try the controls below. Saving and publishing turn on after the portfolio design migration
				is applied.
			</p>
		{/if}
		<div class="controls studio-card studio-card__pad">
			<div>
				<label for="design-page">Page or template</label>
				<select id="design-page" value={pageId} onchange={changePage} disabled={busy}>
					{#each Object.entries(pageRegistry) as [key, label] (key)}
						<option value={key}>{label}</option>
					{/each}
				</select>
			</div>
			<fieldset>
				<legend>Accent colors</legend>
				<div class="colors">
					<label
						>Light <input type="color" bind:value={draft.palette.light} disabled={busy} /></label
					>
					<label>Dark <input type="color" bind:value={draft.palette.dark} disabled={busy} /></label>
					<Button
						type="button"
						variant="ghost"
						disabled={busy}
						onclick={() => (draft.palette = { ...defaultPalette })}>Reset colors</Button
					>
				</div>
			</fieldset>
		</div>
		<div class="design-grid">
			<div class="studio-card studio-card__pad">
				<h3>Page sections</h3>
				<p class="hint">
					{pageId === 'home'
						? 'Drag sections to reorder, or use the arrows.'
						: 'Add reusable sections below the existing page, then arrange them here.'}
				</p>
				<ol class="canvas">
					{#each blocks as block, index (block.id)}
						<li
							class:chosen={selectedId === block.id}
							ondragover={dragOver}
							ondrop={(event) => drop(event, index)}
						>
							<span
								class="handle"
								draggable={!busy}
								ondragstart={(event) => dragStart(event, index)}
								ondragend={() => (dragged = -1)}
								aria-hidden="true"><GripVertical size={16} /></span
							>
							<button
								type="button"
								class="pick"
								aria-pressed={selectedId === block.id}
								onclick={() => (selectedId = block.id)}
								>{block.heading || sectionRegistry[block.type].label}</button
							>
							<button
								type="button"
								class="icon"
								disabled={busy || index === 0}
								aria-label={'Move ' + sectionRegistry[block.type].label + ' up'}
								onclick={() => move(index, index - 1)}><ArrowUp size={17} /></button
							>
							<button
								type="button"
								class="icon"
								disabled={busy || index === blocks.length - 1}
								aria-label={'Move ' + sectionRegistry[block.type].label + ' down'}
								onclick={() => move(index, index + 1)}><ArrowDown size={17} /></button
							>
						</li>
					{:else}
						<li class="empty">No added sections yet.</li>
					{/each}
				</ol>
				<div class="actions library">
					<label for="design-block-type">Section library</label>
					<select id="design-block-type" bind:value={addType} disabled={busy}>
						{#each available as [type, spec] (type)}<option value={type}>{spec.label}</option
							>{/each}
					</select>
					<Button type="button" disabled={busy || blocks.length >= 20} onclick={addSection}
						>Add section</Button
					>
				</div>
			</div>
			<div class="studio-card studio-card__pad inspector">
				<h3>Section settings</h3>
				{#if selected}
					<p class="hint">{sectionRegistry[selected.type].label}</p>
					{#if sectionRegistry[selected.type].fields?.includes('heading')}
						<label for="design-heading">Heading</label>
						<input
							id="design-heading"
							bind:value={selected.heading}
							maxlength="100"
							disabled={busy}
						/>
					{/if}
					{#if sectionRegistry[selected.type].fields?.includes('body')}
						<label for="design-body">Text</label>
						<textarea
							id="design-body"
							bind:value={selected.body}
							maxlength="4000"
							rows="4"
							disabled={busy}></textarea>
					{/if}
					{#if sectionRegistry[selected.type].topics}
						<p class="hint">These topics are shared wherever you add Currently exploring.</p>
						{#each draft.topics as topic, index (index)}
							<div class="topic">
								<label for={'topic-title-' + index}>Topic {index + 1}</label>
								<input
									id={'topic-title-' + index}
									bind:value={topic.title}
									maxlength="100"
									disabled={busy}
								/>
								<label for={'topic-detail-' + index}>Description</label>
								<textarea
									id={'topic-detail-' + index}
									bind:value={topic.detail}
									maxlength="1200"
									rows="3"
									disabled={busy}></textarea>
								<Button
									type="button"
									variant="ghost"
									disabled={busy}
									onclick={() => draft.topics.splice(index, 1)}>Remove topic {index + 1}</Button
								>
							</div>
						{/each}
						<Button
							type="button"
							variant="outline"
							disabled={busy || draft.topics.length >= 12}
							onclick={() => draft.topics.push({ title: '', detail: '' })}>Add topic</Button
						>
					{/if}
					{#if !sectionRegistry[selected.type].required}
						<Button
							type="button"
							variant="ghost"
							disabled={busy}
							onclick={() => removeSection(blocks.indexOf(selected))}>Remove section</Button
						>
					{/if}
					{#if !sectionRegistry[selected.type].native}
						<details class="preview-wrap">
							<summary>Preview selected section</summary>
							<label for="design-preview-mode">Preview mode</label>
							<select id="design-preview-mode" bind:value={previewMode}>
								<option value="light">Light</option><option value="dark">Dark</option>
							</select>
							<div
								class="preview"
								class:night={previewMode === 'dark'}
								style:--portfolio-accent={draft.palette[previewMode]}
							>
								<ReusableSection block={selected} topics={draft.topics} />
							</div>
						</details>
					{:else}
						<p class="hint">
							This section uses your existing portfolio content and can be moved. Edit structured
							content in Profile, Work, or Projects.
						</p>
					{/if}
				{:else}
					<p class="hint">Add or select a section to edit its settings.</p>
				{/if}
			</div>
		</div>
		<div class="studio-card studio-card__pad">
			<div class="actions">
				<Button
					type="button"
					disabled={!configured || busy || !dirty}
					onclick={() => persist('save')}>Save design draft</Button
				>
				<Button
					type="button"
					variant="outline"
					disabled={!configured ||
						busy ||
						dirty ||
						!entry?.hasSavedDraft ||
						JSON.stringify(entry?.published) === snapshot}
					onclick={() => persist('publish')}>Publish saved design</Button
				>
				{#if entry?.published}<Button
						type="button"
						variant="ghost"
						disabled={busy || dirty}
						onclick={() => persist('restore')}>Restore original design</Button
					>{/if}
			</div>
			{#if notice}<p role="status" class="hint">{notice}</p>{/if}
			{#if error}<p role="alert" class="hint">{error}</p>{/if}
		</div>
	</div>
{:else if error}
	<div class="studio-card studio-card__pad">
		<p role="alert">{error}</p>
		<Button type="button" onclick={() => load()}>Retry</Button>
	</div>
{:else}
	<p class="studio-card studio-card__pad" role="status">Loading designer…</p>
{/if}

<style>
	.designer,
	.inspector,
	.topic,
	.controls,
	.canvas {
		display: grid;
		gap: 0.8rem;
		align-content: start;
		min-width: 0;
	}
	.controls {
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr);
		align-items: center;
	}
	.design-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.8rem;
		align-items: start;
	}
	h3 {
		font-weight: 680;
		font-size: 1.06rem;
	}
	.hint {
		font-size: 0.83rem;
		line-height: 1.5;
		color: var(--studio-muted);
		padding-block: 0.4rem;
	}
	.setup {
		padding: 0.75rem;
		border: 1px solid var(--studio-border);
		border-radius: 0.5rem;
		font-size: 0.86rem;
	}
	label,
	legend {
		font-size: 0.84rem;
		font-weight: 650;
		display: block;
	}
	select,
	input:not([type='color']),
	textarea {
		width: 100%;
		padding: 0.5rem;
		color: inherit;
		background: hsl(var(--background));
		border: 1px solid var(--studio-border);
		border-radius: 0.4rem;
	}
	textarea {
		resize: vertical;
	}
	input[type='color'] {
		width: 2.6rem;
		height: 2.3rem;
		cursor: pointer;
	}
	.colors,
	.actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.55rem;
	}
	.colors label {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
	}
	.canvas {
		margin-block: 0.5rem;
		list-style: none;
	}
	.canvas li {
		display: flex;
		align-items: center;
		gap: 0.28rem;
		border: 1px solid var(--studio-border);
		border-radius: 0.5rem;
	}
	.canvas li.chosen {
		border-color: var(--studio-accent);
		background: var(--studio-soft);
	}
	.handle,
	.icon {
		display: grid;
		place-items: center;
		min-width: 2.2rem;
		min-height: 2.55rem;
	}
	.handle {
		cursor: grab;
		color: var(--studio-muted);
	}
	.pick {
		flex: 1;
		min-height: 2.55rem;
		text-align: left;
		overflow-wrap: anywhere;
		font-size: 0.86rem;
	}
	.icon:disabled {
		opacity: 0.3;
	}
	.empty {
		padding: 0.65rem;
	}
	.library label,
	.library select {
		flex: 0 0 100%;
	}
	.topic {
		padding: 0.6rem;
		border: 1px solid var(--studio-border);
		border-radius: 0.4rem;
	}
	.preview-wrap {
		padding: 0.65rem;
		border: 1px solid var(--studio-border);
		border-radius: 0.4rem;
	}
	.preview {
		background: #f8fafc;
		color: #161922;
		padding-inline: 0.7rem;
		border-radius: 0.4rem;
	}
	.preview.night {
		background: #141c2a;
		color: #ecf1fa;
	}
	@media (max-width: 64rem) {
		.controls,
		.design-grid {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
