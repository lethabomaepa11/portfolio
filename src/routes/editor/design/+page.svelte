<script>
 import { defaultHiringPrompt } from '$lib/hiring-prompt.js';
	import { beforeNavigate, invalidateAll } from '$app/navigation';
	import { onMount } from 'svelte';
	import { insertMime } from '$lib/portfolio-canvas.js';
	import {
		ArrowDown,
		ArrowLeft,
		ArrowUp,
		ChevronDown,
		Database,
		Download,
		Upload,
		GripVertical,
		Layers3,
		LocateFixed,
		Monitor,
		Moon,
		PanelRight,
		Plus,
		Redo2,
		Smartphone,
		Sun,
		Tablet,
		Undo2
	} from 'lucide-svelte';
	import {
		fetchEditorBlogPosts,
		fetchEditorDesign,
		fetchPublicPortfolio,
		writeEditorDesign
	} from '$lib/api/portfolio-client.ts';
	import {
		actionVariants,
		groupLayouts,
		canGroup,
		layerOrder,
		placeSection,
		sectionChildren,
		validDestination,
		defaultDesign,
		defaultPalette,
		pageSnapshot,
		importPageLayout,
		publicLayout,
		moveSection,
		newSection,
		normalizeDesign,
		pageRegistry,
		workspaceViews,
		workspaceFormViews,
		isHomeLayout,
		sectionBody,
		sectionItems,
		sectionLabel,
		sectionRegistry,
		sectionsFor,
		spacingOptions,
		surfaceOptions,
		textBindings
	} from '$lib/portfolio-builder.js';
	import './designer.css';
	import { partIds } from '$lib/part-ids.js';
	import { controls, sizes, normalizeParts, validRecord, hexColor, isWorkspacePart } from '$lib/part-styles.js';
	let part = $state('');
	let record = $state('');
	const partKey = $derived(record ? part + '@' + record : part);
	const instances = $derived(rows.find((r) => r.id === part)?.instances ?? []);
	let rows = $state([]);
	let query = $state('');
	let size = $state('base');
	const titlePart = (id) => id.replaceAll(/-+/g, ' ');
	const workspace = $derived(route === 'workspace');
	const catalog = $derived.by(() => {
		const current = new Set(rows.map((r) => r.id));
		return [
			...rows,
			...partIds.filter((id) => isWorkspacePart(id) === workspace && !current.has(id)).map((id) => ({ id, absent: true }))
		].filter((r) =>
			(titlePart(r.id) + ' ' + (r.label || '')).toLowerCase().includes(query.toLowerCase())
		);
	});
	function choosePart(row) {
		if (!partIds.includes(row.id)) return;
		selectedId = row.block || '';
		part = row.id;
		record = '';
		if (window.matchMedia('(max-width:760px)').matches) pane = 'inspect';
		const el = canvasFrame?.contentDocument?.querySelector('[data-part="' + part + '"]');
		el?.scrollIntoView({ block: 'center' });
	}
	function editPart(key, value) {
		if (busy || !part) return;
		const next = structuredClone($state.snapshot(draft.parts) || {});
		const fields = ((next[partKey] ??= {})[size] ??= {});
		if (!key) delete next[partKey][size];
		else if (value === '') delete fields[key];
		else fields[key] = typeof controls[key][0] === 'number' ? Number(value) : value;
		const clean = normalizeParts(next);
		changed();
		if (Object.keys(clean).length) draft.parts = clean;
		else delete draft.parts;
	}

	const widths = { desktop: 1440, tablet: 768, phone: 390 };
	const paths = {
		workspace: '/editor',
		home: '/',
		'home-profile': '/?view=profile',
		about: '/about',
		skills: '/skills',
		experience: '/experience',
		contact: '/contact',
		services: '/services',
		projects: '/projects',
		blog: '/blog'
	};
	const sourceRules = {
		'page-content':
			'Published route content. Edit its appearance here and manage source content in the editor.',
		'route-section':
			'Built-in route section using its original data. Move it or style it here without changing the source records.',
		intro: 'Profile, hosted CV, and featured public projects.',
		work: 'Only published work case studies.',
		projects: 'Reviewed public projects.',
		experience: 'Only published experience entries.',
		about: 'Published profile copy.',
		contact: 'Existing contact form. Submitting is disabled in the canvas.',
		exploring: 'Shared topics from the saved design. Update topics here to update all instances.',
		group: 'Arrange components in a stack or in two columns. Columns stack on phones.',
		action: 'A reusable link. Choose a site path, section anchor, or HTTPS URL.',
		text: 'Manual text or one approved public profile field. A text section cannot bind to a list or an arbitrary API.',
		'project-list': 'Published project records, shown with the site’s project card.',
		'work-list': 'Published case studies, shown with title, summary, and links.'
	};

	let draft = $state(null);
	let entry = $state(null);
	let data = $state(null);
	let posts = $state([]);
	let postsUnavailable = $state(false);
	let configured = $state(false);
	let busy = $state(true);
	let notice = $state('');
	let error = $state('');
	let saved = $state('');
	let route = $state('home');
	let chosenRecord = $state('');
	let workspaceView = $state('home');
	let selectedId = $state('');
	let library = $state(false);
	let pane = $state('canvas');
	let device = $state('desktop');
	let theme = $state('light');
	let nonce = $state('');
	let canvasFrame = $state(null);
	let canvasRoot = $state(null);
	let zoom = $state('fit');
	let reveal = $state({ id: '', revision: 0 });
	let frameReady = $state(false);
	let canvasWidth = $state(0);
	let canvasHeight = $state(0);
	let dragged = $state('');
	let importFile = $state(null);
	let undoStack = $state([]);
	let redoStack = $state([]);

	const pageId = $derived(route);
	const blocks = $derived(workspace ? [] : sectionsFor(draft, pageId));
	const selected = $derived(blocks.find((block) => block.id === selectedId));
	const duplicateSources = $derived(selected
		? [selected, ...(selected.type === 'group' ? sectionChildren(blocks, selected.id) : [])]
		: []);
	const canDuplicate = $derived(Boolean(selected && !sectionRegistry[selected.type].native &&
		blocks.length + duplicateSources.length <= 20));
	const dirty = $derived(Boolean(draft && JSON.stringify(draft) !== saved));
	const records = $derived(
		route === 'project-detail'
			? (data?.caseStudies ?? [])
			: route === 'work-detail'
				? (data?.workCaseStudies ?? [])
				: route === 'blog-detail'
					? posts
					: []
	);
	const path = $derived(
		(workspace ? (workspaceFormViews[workspaceView]?.path ?? paths.workspace + '?workspaceView=' + workspaceView) : paths[route]) ??
			(chosenRecord
				? (route === 'project-detail'
						? '/projects/'
						: route === 'work-detail'
							? '/work/'
							: '/blog/') + encodeURIComponent(chosenRecord)
				: null)
	);
	const frameUrl = $derived(
		path && nonce
			? path + (path.includes('?') ? '&' : '?') + 'studioCanvas=1&channel=' + nonce
			: null
	);
	const fitScale = $derived(Math.min(1, Math.max(0.1, (canvasWidth - 24) / widths[device])));
	const canvasScale = $derived(zoom === 'fit' ? fitScale : Number(zoom) / 100);
	const frameHeight = $derived(Math.max(620, Math.round((canvasHeight - 36) / canvasScale)));
	const available = $derived(
		Object.entries(sectionRegistry).filter(
			([type, spec]) =>
				!spec.native ||
				(!spec.template && isHomeLayout(pageId) && !blocks.some((block) => block.type === type))
		)
	);
	let dragTarget = $state('');

	function changed() {
		undoStack = [...undoStack.slice(-39), JSON.stringify(draft)];
		redoStack = [];
	}
	function undo() {
		const value = undoStack.at(-1);
		if (!value || busy) return;
		redoStack = [...redoStack, JSON.stringify(draft)];
		undoStack = undoStack.slice(0, -1);
		draft = JSON.parse(value);
	}
	function redo() {
		const value = redoStack.at(-1);
		if (!value || busy) return;
		undoStack = [...undoStack, JSON.stringify(draft)];
		redoStack = redoStack.slice(0, -1);
		draft = JSON.parse(value);
	}
	function keyboard(event) {
		if (
			!(event.metaKey || event.ctrlKey) ||
			event.altKey ||
			event.key.toLowerCase() !== 'z' ||
			(event.target instanceof HTMLElement &&
				event.target.closest('input, textarea, select, [contenteditable]'))
		)
			return;
		event.preventDefault();
		if (event.shiftKey) redo();
		else undo();
	}
	beforeNavigate(({ cancel }) => {
		if (dirty && !window.confirm('Leave without saving your design draft?')) cancel();
	});

	function setDraft(value) {
		draft = normalizeDesign(value);
		saved = JSON.stringify(draft);
		undoStack = [];
		redoStack = [];
	}
	async function load(signal) {
		busy = true;
		error = '';
		try {
			const [design, portfolio] = await Promise.all([
				fetchEditorDesign(undefined, { signal }),
				fetchPublicPortfolio(undefined, { signal })
			]);
			data = portfolio;
			configured = design.configured;
			entry = design.entry ?? null;
			setDraft(
				entry?.draft ?? design.preview ?? portfolio.design ?? defaultDesign(portfolio.interests)
			);
			if (!selectedId && isHomeLayout(pageId)) selectedId = sectionsFor(draft, pageId)[0]?.id ?? '';
			void fetchEditorBlogPosts(undefined, { signal })
				.then((response) => {
					posts = response.posts.filter((post) => post.published === true);
				})
				.catch(() => {
					if (!signal?.aborted) postsUnavailable = true;
				});
		} catch (cause) {
			if (!signal?.aborted) error = cause.message;
		} finally {
			if (!signal?.aborted) busy = false;
		}
	}
	onMount(() => {
		const controller = new AbortController();
		nonce = crypto.randomUUID();
		if (window.matchMedia('(max-width: 760px)').matches) device = 'phone';
		void load(controller.signal);
		return () => controller.abort();
	});

	function select(id, fromCanvas = false) {
		if (!fromCanvas) part = '';
		if (!blocks.some((block) => block.id === id)) return;
		selectedId = id;
		library = false;
		if (fromCanvas && window.matchMedia('(max-width: 760px)').matches) pane = 'inspect';
		if (!fromCanvas && !window.matchMedia('(max-width: 760px)').matches) locate(id);
	}

	function locate(id = selectedId) {
		if (!id || !frameReady) return;
		pane = 'canvas';
		reveal = { id, revision: reveal.revision + 1 };
	}
	function changeZoom(event) {
		zoom = event.currentTarget.value;
		if (canvasRoot) canvasRoot.scrollLeft = 0;
	}
	function changeDevice(value) {
		device = value;
		zoom = 'fit';
		if (canvasRoot) canvasRoot.scrollLeft = 0;
	}

	function reloadFrame() {
		rows = [];
		part = '';
		frameReady = false;
		reveal = { id: '', revision: 0 };
		nonce = crypto.randomUUID();
	}
	function choosePage(event) {
		route = event.currentTarget.value;
		library = false;
		const recordsForRoute =
			route === 'project-detail'
				? data?.caseStudies
				: route === 'work-detail'
					? data?.workCaseStudies
					: route === 'blog-detail'
						? posts
						: [];
		chosenRecord = recordsForRoute?.[0]?.slug ?? '';
		selectedId = sectionsFor(draft, route)[0]?.id ?? '';
		reloadFrame();
	}
	function resetProfileLayout() {
		if (busy || pageId !== 'home-profile' || !draft.pages['home-profile']) return;
		changed();
		delete draft.pages['home-profile'];
		selectedId = sectionsFor(draft, 'home-profile')[0]?.id ?? '';
		notice = 'Profile view now follows Home again.';
	}
	function chooseWorkspaceView(event) {
		workspaceView = event.currentTarget.value;
		reloadFrame();
	}
	function chooseRecord(event) {
		chosenRecord = event.currentTarget.value;
		reloadFrame();
	}

	function move(from, to, nesting = false) {
		if (nesting && !busy) {
			const next = placeSection(blocks, from, to, true);
			if (next === blocks) return;
			changed();
			draft.pages[pageId] = next;
			notice = 'Moved ' + titleOf(next.find((block) => block.id === from)) + '.';
			return;
		}
		const fromIndex = blocks.findIndex((block) => block.id === from);
		const toIndex = blocks.findIndex((block) => block.id === to);
		if (busy || fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) return;
		const source = blocks[fromIndex];
		changed();
		draft.pages[pageId] = moveSection(blocks, fromIndex, toIndex);
		notice = 'Moved ' + titleOf(source) + '.';
	}
	function add(type, after = selectedId) {
		if (busy || workspace || blocks.length >= 20 || !available.some(([id]) => id === type)) return;
		changed();
		const block = newSection(type, crypto.randomUUID());
		const target = blocks.find(({ id }) => id === after);
		const parent = target?.type === 'group' ? target.id : target?.parent;
		if (parent && canGroup(type)) block.parent = parent;
		const anchor = target?.type === 'group' && parent && canGroup(type)
			? sectionChildren(blocks, parent).at(-1)?.id ?? after
			: after;
		const adjacent = blocks.findIndex(({ id }) => id === anchor);
		const next = [...blocks];
		next.splice(adjacent < 0 ? next.length : adjacent + 1, 0, block);
		draft.pages[pageId] = next;
		selectedId = block.id;
		library = false;
		pane = 'inspect';
	}
	function placeIn(block, groupId) {
		if (!block || busy || (block.parent ?? '') === groupId) return;
		const next = groupId
			? placeSection(blocks, block.id, groupId, true)
			: blocks.map((item) => {
				if (item.id !== block.id) return item;
				const { parent, ...root } = item;
				return root;
			});
		if (next === blocks) return;
		changed();
		draft.pages[pageId] = next;
	}
	function exportPage() {
		const value = pageSnapshot($state.snapshot(draft), pageId, rows);
		const url = URL.createObjectURL(new Blob([JSON.stringify(value, null, 2) + '\n'], { type: 'application/json' }));
		const link = document.createElement('a');
		link.href = url;
		link.download = 'portfolio-' + pageId + '.json';
		link.click();
		setTimeout(() => URL.revokeObjectURL(url), 1000);
	}
	async function importPage(event) {
		const input = event.currentTarget;
		const file = input.files?.[0];
		input.value = '';
		if (!file || busy || workspace || !draft) return;
		const page = pageId;
		error = '';
		notice = '';
		if (file.size > 256 * 1024) {
			error = 'Choose a page JSON file smaller than 256 KB.';
			return;
		}
		try {
			let snapshot;
			try {
				snapshot = JSON.parse(await file.text());
			} catch {
				throw new Error('That file is not valid JSON.');
			}
			if (busy || pageId !== page) return;
			const next = importPageLayout($state.snapshot(draft), page, snapshot);
			changed();
			draft = next;
			part = '';
			record = '';
			selectedId = sectionsFor(next, page)[0]?.id ?? '';
			notice = 'Page layout imported into the draft. Shared styles are unchanged.';
		} catch (cause) {
			error = cause.message;
		}
	}

	function hideSection() {
		if (busy || !selected || !sectionRegistry[selected.type].required) return;
		changed();
		draft.pages[pageId] = blocks.map((block) => {
			if (block.id !== selectedId) return block;
			const { hidden, ...visible } = block;
			return hidden ? visible : { ...visible, hidden: true };
		});
	}
	function remove() {
		if (busy || !selected || sectionRegistry[selected.type].required) return;
		changed();
		draft.pages[pageId] = blocks.flatMap((block) => {
			if (block.id === selectedId) {
				return sectionChildren(blocks, selectedId).map(({ parent, ...child }) => child);
			}
			return block.parent === selectedId ? [] : [block];
		});
		selectedId = '';
	}
	function duplicate() {
		if (busy || !canDuplicate) return;
		const sources = $state.snapshot(duplicateSources);
		const ids = new Map(sources.map(({ id }) => [id, crypto.randomUUID()]));
		const copies = sources.map((source) => ({
			...source,
			id: ids.get(source.id),
			...(ids.has(source.parent) ? { parent: ids.get(source.parent) } : {})
		}));
		changed();
		const index = blocks.findIndex(({ id }) => id === selectedId);
		const next = [...blocks];
		next.splice(index + 1, 0, ...copies);
		draft.pages[pageId] = next;
		const parts = $state.snapshot(draft.parts ?? {});
		for (const [key, styles] of Object.entries(parts)) {
			const [component, instance] = key.split('@');
			const copy = ids.get(instance);
			if (copy) (draft.parts ??= {})[component + '@' + copy] = styles;
		}
		selectedId = copies[0].id;
		if (copies[0].type === 'group') notice = 'Duplicated group and its components.';
	}
	function changeHiring(field, value) {
  changed();
  draft.hiringPrompt = { ...defaultHiringPrompt, ...draft.hiringPrompt, [field]: value };
 }
 function resetColors() {
		changed();
		draft.palette = { ...defaultPalette };
	}
	function titleOf(block) {
		return sectionLabel(block, pageId);
	}

	function message(event) {
		const payload = event.data;
		if (
			!canvasFrame ||
			event.source !== canvasFrame.contentWindow ||
			event.origin !== window.location.origin ||
			payload?.scope !== 'portfolio-canvas' ||
			payload.channel !== nonce
		)
			return;
		if (payload.kind === 'parts' && Array.isArray(payload.rows))
			rows = payload.rows.filter((r) => partIds.includes(r.id) && isWorkspacePart(r.id) === workspace);
		if (payload.kind === 'part' && partIds.includes(payload.part) && isWorkspacePart(payload.part) === workspace) {
			part = payload.part;
			record = validRecord(payload.record) ? payload.record : '';
			selectedId = payload.block || '';
			library = false;
			if (window.matchMedia('(max-width:760px)').matches) pane = 'inspect';
		}
		if (payload.kind === 'ready') frameReady = true;
		if (payload.kind === 'insert' && blocks.some(({ id }) => id === payload.to)) add(payload.component, payload.to);
		if (payload.kind === 'select' && typeof payload.id === 'string') select(payload.id, true);
		if (
			payload.kind === 'move' &&
			typeof payload.from === 'string' &&
			typeof payload.to === 'string'
		)
			move(payload.from, payload.to, true);
	}

	$effect(() => {
		if (!frameReady || !draft || !canvasFrame || !nonce) return;
		const payload = {
			scope: 'portfolio-canvas',
			channel: nonce,
			kind: 'design',
			design: $state.snapshot(draft),
			selectedId,
			part,
			record,
			reveal: $state.snapshot(reveal),
			viewportTheme: theme
		};
		canvasFrame.contentWindow?.postMessage(payload, window.location.origin);
	});

	async function persist(action) {
		if (busy || !entry || (action !== 'save' && dirty)) return;
		if (
			action === 'publish' &&
			!window.confirm('Publish this saved design to the public portfolio?')
		)
			return;
		if (
			action === 'restore' &&
			!window.confirm('Restore the original public design? Your saved draft will stay.')
		)
			return;
		busy = true;
		error = '';
		notice = '';
		try {
			const input = {
				action,
				revision: entry.revision,
				...(action === 'save' ? { draft: normalizeDesign($state.snapshot(draft)) } : {})
			};
			const response = await writeEditorDesign(input);
			entry = response.entry;
			setDraft(entry.draft);
			notice = {
				save: 'Draft saved. Nothing public changed.',
				publish: 'Saved design published.',
				restore: 'Original public design restored. Draft kept.'
			}[action];
			if (action !== 'save') await invalidateAll();
		} catch (cause) {
			error = cause.message;
		} finally {
			busy = false;
		}
	}
</script>

<svelte:head><title>Visual Designer | Portfolio Studio</title></svelte:head>
<svelte:window onmessage={message} onkeydown={keyboard} />

<section class="visual-studio" aria-label="Visual portfolio designer">
	<header class="visual-toolbar">
		<div class="visual-identity">
			<a href="/editor" class="ui-icon" aria-label="Back to portfolio editor"
				><ArrowLeft size={17} /></a
			>
			<div>
				<span>Portfolio Studio</span>
				<h1>Visual designer</h1>
			</div>
		</div>
		<div class="visual-route">
			<label class="sr-only" for="canvas-page">Page to design</label>
			<select id="canvas-page" value={route} onchange={choosePage} disabled={!draft}>
				<option value="workspace">Private editor workspace</option>
				{#each Object.entries(pageRegistry) as [key, name] (key)}<option value={key}>{name}</option
					>{/each}
			</select>
			{#if workspace}
				<label class="sr-only" for="canvas-workspace-view">Editor view to design</label>
				<select id="canvas-workspace-view" value={workspaceView} onchange={chooseWorkspaceView}>
					{#each Object.entries(workspaceViews) as [key, name] (key)}<option value={key}>{name}</option>{/each}
					{#each Object.entries(workspaceFormViews) as [key, view] (key)}<option value={key}>{view.label}</option>{/each}
				</select>
			{:else if records.length}
				<label class="sr-only" for="canvas-record">Record to preview</label>
				<select id="canvas-record" value={chosenRecord} onchange={chooseRecord}>
					{#each records as record (record.slug)}<option value={record.slug}>{record.title}</option
						>{/each}
				</select>
			{/if}
		</div>
		<div class="visual-actions">
			<input bind:this={importFile} hidden type="file" accept=".json,application/json" onchange={importPage} />
			<button type="button" class="ui-icon" disabled={busy || workspace || !draft}
				aria-label="Import page layout JSON" title="Import layout and saved button, text and group styles; shared styles stay the same"
				onclick={() => importFile?.click()}><Upload size={17} /></button>
			<button type="button" class="ui-icon" disabled={!frameReady || !draft} aria-label="Export page JSON" title="Export page JSON" onclick={exportPage}><Download size={17} /></button>
			<button
				type="button"
				class="ui-icon"
				aria-label="Undo"
				title="Undo"
				disabled={!undoStack.length || busy}
				onclick={undo}><Undo2 size={17} /></button
			>
			<button
				type="button"
				class="ui-icon"
				aria-label="Redo"
				title="Redo"
				disabled={!redoStack.length || busy}
				onclick={redo}><Redo2 size={17} /></button
			>
			<button
				type="button"
				class="ui-button"
				disabled={!configured || busy || !dirty}
				onclick={() => persist('save')}>Save draft</button
			>
			<button
				type="button"
				class="ui-primary"
				disabled={workspace || !configured ||
					busy ||
					dirty ||
					!entry?.hasSavedDraft ||
					JSON.stringify(entry?.published) === JSON.stringify(publicLayout($state.snapshot(draft)))}
				onclick={() => persist('publish')}>Publish</button
			>
		</div>
	</header>

	{#if error}<p class="visual-message is-error" role="alert">
			{error}{#if !draft}<button onclick={() => load()} type="button">Retry</button>{/if}
		</p>{/if}
	{#if notice}<p class="visual-message" role="status">{notice}</p>{/if}
	{#if draft && !configured}<p class="visual-message" role="status">
			Preview only. Apply the portfolio design migration to enable Save and Publish.
		</p>{/if}

	{#if draft}
		<div class="visual-mobile" aria-label="Designer panels">
			<button type="button" aria-pressed={pane === 'layers'} onclick={() => (pane = 'layers')}
				><Layers3 size={15} /> Layers</button
			>
			<button type="button" aria-pressed={pane === 'canvas'} onclick={() => (pane = 'canvas')}
				><Monitor size={15} /> Canvas</button
			>
			<button type="button" aria-pressed={pane === 'inspect'} onclick={() => (pane = 'inspect')}
				><PanelRight size={15} /> Inspector</button
			>
		</div>
		<div class="visual-grid" data-pane={pane}>
			<aside class="visual-layers" aria-label="Page layers and component library">
				<div class="visual-side-head">
					<div>
						<span class="ui-eyebrow">Workspace</span>
						<h2>{library ? 'Components' : 'Layers'}</h2>
					</div>
					<button
						class="ui-icon"
						type="button"
						disabled={workspace}
						onclick={() => (library = !library)}
						aria-label={library ? 'Show layers' : 'Add component'}
						title={library ? 'Show layers' : 'Add component'}
					>
						{#if library}<Layers3 size={17} />{:else}<Plus size={18} />{/if}
					</button>
				</div>
				{#if library}
					<p class="ui-copy">
						Drag a component onto the canvas, or click to insert it {selected?.type === 'group' ? 'at the end of the selected group (or on the page if it cannot be grouped)' : selected ? 'after the selected layer' : 'on this page'}.
					</p>
					<ul class="visual-library">
						{#each available as [type, spec] (type)}
							<li>
								<button
									disabled={busy || blocks.length >= 20}
									type="button"
									draggable={!busy && blocks.length < 20}
									ondragstart={(event) => {
										event.dataTransfer.setData(insertMime, type);
										event.dataTransfer.effectAllowed = 'copy';
									}}
									onclick={() => add(type)}
									><Plus size={15} /><span
										><strong>{spec.label}</strong><small
											>{type === 'text'
												? 'Manual text or profile field'
												: type === 'exploring'
													? 'Shared editable topics'
													: spec.limit
														? 'Published API records'
														: spec.source || 'Built-in section'}</small
										></span
									></button
								>
							</li>
						{/each}
					</ul>
				{:else}
					<p class="ui-copy">
						{workspace ? 'Pick a workspace component to style. Save draft applies it privately; nothing is published.' : isHomeLayout(pageId)
							? 'Drag a layer or move it with the arrow buttons.'
							: 'Place reusable layers above or below the existing page content.'}
					</p>
					{#if pageId === 'home-profile'}
						<p class="ui-copy">
							{draft.pages['home-profile']
								? 'This layout is separate from Home. Both use the same portfolio content.'
								: 'This view follows Home until you change a layer here.'}
						</p>
						{#if draft.pages['home-profile']}
							<button type="button" class="ui-button" disabled={busy} onclick={resetProfileLayout}
								>Follow Home layout</button
							>
						{/if}
					{/if}
					<details class="part-list" open={workspace}>
						<summary>Components ({rows.length} on canvas)</summary>
						<input
							type="search"
							placeholder="Find a component"
							aria-label="Find a component"
							bind:value={query}
						/>
						<div>
							{#each catalog as row (row.id)}
								<button
									type="button"
									style:padding-inline-start={8 + Math.min(row.depth || 0, 6) * 9 + 'px'}
									aria-pressed={part === row.id}
									onclick={() => choosePart(row)}
								>
									{row.label || titlePart(row.id)}
									<small
										>{row.absent ? 'Other page or state' : row.block || 'Shared layout'} · {row.id}</small
									>
								</button>
							{/each}
						</div>
					</details>
					<ol class="visual-layer-list">
						{#each layerOrder(blocks) as block (block.id)}
							{@const siblings = sectionChildren(blocks, block.parent)}
							{@const index = siblings.findIndex((item) => item.id === block.id)}
							<li
								class:target={dragTarget === block.id}
								style:margin-inline-start={block.parent ? '1rem' : undefined}
								ondragover={(event) => {
									if (dragged) {
										event.preventDefault();
										dragTarget = block.id;
									}
								}}
								ondrop={(event) => {
									if (dragged) {
										event.preventDefault();
										move(dragged, block.id, true);
										dragged = '';
										dragTarget = '';
									}
								}}
							>
								<span
									class="layer-grip"
									draggable={!busy}
									aria-hidden="true"
									ondragstart={(event) => {
										dragged = block.id;
										event.dataTransfer.setData('text/plain', block.id);
										event.dataTransfer.effectAllowed = 'move';
									}}
									ondragend={() => {
										dragged = '';
										dragTarget = '';
									}}><GripVertical size={15} /></span
								>
								<button
									type="button"
									class="layer-name"
									aria-current={selectedId === block.id ? 'true' : undefined}
									onclick={() => select(block.id)}>{titleOf(block)}{block.hidden ? ' (hidden)' : ''}</button
								>
								<button
									class="layer-arrow"
									type="button"
									disabled={busy || index === 0}
									aria-label={'Move ' + titleOf(block) + ' up'}
									onclick={() => move(block.id, siblings[index - 1]?.id)}
									><ArrowUp size={13} /></button
								>
								<button
									class="layer-arrow"
									type="button"
									disabled={busy || index === siblings.length - 1}
									aria-label={'Move ' + titleOf(block) + ' down'}
									onclick={() => move(block.id, siblings[index + 1]?.id)}
									><ArrowDown size={13} /></button
								>
							</li>
						{/each}
					</ol>
					<button class="insert-cta" type="button" disabled={workspace} onclick={() => (library = true)}
						><Plus size={16} /> Insert component</button
					>
				{/if}
			</aside>

			<div class="visual-center">
				<div class="canvas-toolbar" aria-label="Canvas controls">
					<div class="frame-controls" role="group" aria-label="Viewport width">
						<button
							type="button"
							class="ui-icon"
							aria-label="Desktop viewport"
							aria-pressed={device === 'desktop'}
							onclick={() => changeDevice('desktop')}><Monitor size={16} /></button
						>
						<button
							type="button"
							class="ui-icon"
							aria-label="Tablet viewport"
							aria-pressed={device === 'tablet'}
							onclick={() => changeDevice('tablet')}><Tablet size={16} /></button
						>
						<button
							type="button"
							class="ui-icon"
							aria-label="Phone viewport"
							aria-pressed={device === 'phone'}
							onclick={() => changeDevice('phone')}><Smartphone size={16} /></button
						>
					</div>
					<span class="canvas-dimension">{widths[device]} px</span>
					<label class="sr-only" for="designer-zoom">Canvas zoom</label>
					<select id="designer-zoom" class="canvas-zoom" value={zoom} onchange={changeZoom}>
						<option value="fit">Fit ({Math.round(fitScale * 100)}%)</option>
						{#each [25, 50, 75, 100, 125, 150] as percent (percent)}
							<option value={String(percent)}>{percent}%</option>
						{/each}
					</select>
					<button
						class="ui-icon"
						type="button"
						disabled={!selected || !frameReady}
						aria-label="Locate selected section"
						title="Locate selected section"
						onclick={() => locate()}><LocateFixed size={16} /></button
					>
					<button
						type="button"
						class="ui-icon"
						title="Switch preview theme"
						aria-label={theme === 'light' ? 'Preview dark mode' : 'Preview light mode'}
						aria-pressed={theme === 'dark'}
						onclick={() => (theme = theme === 'light' ? 'dark' : 'light')}
					>
						{#if theme === 'light'}<Moon size={16} />{:else}<Sun size={16} />{/if}
					</button>
				</div>
				<div
					class="visual-canvas"
					bind:this={canvasRoot}
					bind:clientWidth={canvasWidth}
					bind:clientHeight={canvasHeight}
				>
					{#if frameUrl}
						{#key frameUrl}
							<div
								class="frame-viewport"
								style:width={widths[device] * canvasScale + 'px'}
								style:height={frameHeight * canvasScale + 'px'}
							>
								<iframe
									bind:this={canvasFrame}
									title="Live portfolio design canvas"
									src={frameUrl}
									style:width={widths[device] + 'px'}
									style:height={frameHeight + 'px'}
									style:transform={'scale(' + canvasScale + ')'}
								></iframe>
							</div>
						{/key}
						{#if !frameReady}<div class="canvas-loading" role="status">
								Connecting to the real portfolio… <button type="button" onclick={reloadFrame}
									>Reload canvas</button
								>
							</div>{/if}
					{:else}
						<p class="no-canvas">
							{route === 'blog-detail' && postsUnavailable
								? 'Could not load blog posts.'
								: 'No published record is available to preview for this template.'}
						</p>
					{/if}
				</div>
			</div>

			<aside class="visual-inspector" aria-label="Properties and data bindings">
				<div class="visual-side-head">
					<div>
						<span class="ui-eyebrow">Properties</span>
						<h2>{selected ? titleOf(selected) : 'Page settings'}</h2>
					</div>
					{#if selectedId}<button
							class="ui-icon"
							type="button"
							aria-label="Show page settings"
							title="Page settings"
							onclick={() => (selectedId = '')}><ChevronDown size={17} /></button
						>{/if}
				</div>
				{#if part}
					<div class="inspect-group">
						<h3>{titlePart(part)}</h3>
						<p class="ui-copy">
							{record ? 'Only this record.' : 'Applies to every instance of this component.'} Blank fields
							inherit the page style.
						</p>
						{#if instances.length || record}
							<label
								>Apply to<select bind:value={record}
									><option value="">All instances</option>
									{#each [...new Set([...instances, record].filter(Boolean))] as item}<option
											value={item}>{item}</option
										>{/each}
								</select></label
							>
						{/if}
						<label
							>Viewport<select bind:value={size}
								>{#each Object.entries(sizes) as [id, media]}<option value={id}
										>{media || 'All widths'}</option
									>{/each}</select
							></label
						>
						{#each Object.entries(controls).filter(([key]) => key !== 'display' || !workspace) as [key, options]}
							{@const value = draft.parts?.[partKey]?.[size]?.[key] ?? ''}
							<label
								>{key === 'display' ? 'Visibility' : titlePart(key)}
								{#if typeof options[0] === 'number'}
									<input
										type="number"
										min={options[0]}
										max={options[1]}
										placeholder="Inherit"
										{value}
										disabled={busy}
										onchange={(e) => {
											const el = e.currentTarget;
											if (el.reportValidity()) editPart(key, el.value);
											else el.value = String(value);
										}}
									/>
								{:else if options[0] === 'hex'}
									<input type="text" placeholder="#RRGGBB or inherit" maxlength="7" {value} disabled={busy}
										onchange={({currentTarget}) => {
											if (!currentTarget.value || hexColor.test(currentTarget.value)) editPart(key, currentTarget.value);
											else {
												currentTarget.setCustomValidity('Enter a six-digit hex color, for example #1357bc.');
												currentTarget.reportValidity();
												currentTarget.value = String(value);
												currentTarget.setCustomValidity('');
											}
										}} />
								{:else}
									<select
										{value}
										disabled={busy}
										onchange={(e) => editPart(key, e.currentTarget.value)}
										><option value="">Inherit</option>{#each options as opt}<option value={opt}
												>{key === 'display' && opt === 'none' ? 'Hidden' : opt}</option
											>{/each}</select
									>
								{/if}</label
							>
						{/each}
						<button
							type="button"
							class="ui-button"
							disabled={busy || !draft.parts?.[partKey]?.[size]}
							onclick={() => editPart()}>Reset this viewport</button
						>
						<button type="button" class="ui-button" onclick={() => (part = '')}
							>Close component</button
						>
					</div>
				{/if}
				{#if selected}
					<div class="inspect-group">
						<h3><Database size={14} /> Data source</h3>
						<p class="ui-copy">{sourceRules[selected.type]}</p>
						<button
							class="ui-button inspector-locate"
							type="button"
							disabled={!frameReady}
							onclick={() => locate()}><LocateFixed size={14} /> Show on canvas</button
						>
						{#if selected.type === 'text'}
							<label for="inspector-binding">Text source</label>
							<select
								id="inspector-binding"
								value={selected.binding ?? 'manual'}
								onchange={(event) => {
									changed();
									selected.binding = event.currentTarget.value;
								}}
								disabled={busy}
							>
								{#each Object.entries(textBindings) as [key, binding] (key)}
									<option value={key}>{binding.label}</option>
								{/each}
							</select>
							{#if selected.binding && selected.binding !== 'manual'}
								<dl class="source-preview">
									<dt>{textBindings[selected.binding]?.description}</dt>
									<dd>{sectionBody(selected, data) || 'No value returned.'}</dd>
								</dl>
							{/if}
						{:else if sectionRegistry[selected.type].limit}
							<p class="source-result">
								{sectionItems(selected, data).length} published records shown.
							</p>
							<label for="inspector-limit">Maximum cards</label>
							<select
								id="inspector-limit"
								value={selected.limit ?? 3}
								onchange={(event) => {
									changed();
									selected.limit = Number(event.currentTarget.value);
								}}
								disabled={busy}
							>
								{#each [1, 2, 3, 4, 5, 6] as count (count)}<option value={count}>{count}</option
									>{/each}
							</select>
						{/if}
					</div>
					<div class="inspect-group">
						<h3>Appearance</h3>
						<label for="inspector-surface">Section surface</label>
						<select
							id="inspector-surface"
							value={selected.surface ?? 'none'}
							disabled={busy}
							onchange={(event) => {
								changed();
								const value = event.currentTarget.value;
								const next = blocks.map((block) =>
									block.id === selectedId ? { ...block, surface: value } : block
								);
								draft.pages[pageId] = next;
							}}
						>
							{#each Object.entries(surfaceOptions) as [value, label] (value)}<option {value}
									>{label}</option
								>{/each}
						</select>
						<label for="inspector-spacing">Spacing above</label>
						<select
							id="inspector-spacing"
							value={selected.spacing ?? 'none'}
							disabled={busy}
							onchange={(event) => {
								changed();
								const value = event.currentTarget.value;
								const next = blocks.map((block) =>
									block.id === selectedId ? { ...block, spacing: value } : block
								);
								draft.pages[pageId] = next;
							}}
						>
							{#each Object.entries(spacingOptions) as [value, label] (value)}<option {value}
									>{label}</option
								>{/each}
						</select>
					</div>
					{#if selected.type === 'group'}
						<div class="inspect-group">
							<label for="inspector-group-layout">Group layout</label>
							<select id="inspector-group-layout" value={selected.layout} onchange={({currentTarget}) => {
								changed();
								selected.layout = currentTarget.value;
							}} disabled={busy}>
								{#each Object.entries(groupLayouts) as [id, label]}<option value={id}>{label}</option>{/each}
							</select>
						</div>
					{:else if canGroup(selected.type) && blocks.some((block) => block.type === 'group')}
						<div class="inspect-group">
							<label for="inspector-parent">Place in</label>
							<select id="inspector-parent" value={selected.parent ?? ''} onchange={({currentTarget}) => placeIn(selected, currentTarget.value)} disabled={busy}>
								<option value="">Page</option>
								{#each blocks.filter((block) => block.type === 'group') as group (group.id)}
									<option value={group.id}>{titleOf(group)}</option>
								{/each}
							</select>
						</div>
					{/if}
					{#if sectionRegistry[selected.type].fields}
						<div class="inspect-group">
							<h3>Content</h3>
							<label for="inspector-heading">{selected.type === 'action' ? 'Button label' : 'Section heading'}</label>
							<input
								id="inspector-heading"
								bind:value={selected.heading}
								onfocus={changed}
								maxlength="100"
								disabled={busy}
							/>
							{#if selected.type === 'action'}
								<label for="inspector-destination">Link destination</label>
								<input id="inspector-destination" type="text" maxlength="512" placeholder="/contact" value={selected.destination} disabled={busy}
									onchange={({ currentTarget }) => {
										if (!validDestination(currentTarget.value)) {
											currentTarget.setCustomValidity('Enter a site path, section anchor, or HTTPS link.');
											currentTarget.reportValidity();
											currentTarget.value = selected.destination;
											currentTarget.setCustomValidity('');
											return;
										}
										if (currentTarget.value !== selected.destination) {
											changed();
											selected.destination = currentTarget.value;
										}
									}} />
								<label for="inspector-variant">Button appearance</label>
								<select id="inspector-variant" value={selected.variant} disabled={busy}
									onchange={({ currentTarget }) => { changed(); selected.variant = currentTarget.value; }}>
									{#each Object.entries(actionVariants) as [id, label]}<option value={id}>{label}</option>{/each}
								</select>
							{/if}
							{#if selected.type === 'text' && (!selected.binding || selected.binding === 'manual')}
								<label for="inspector-body">Section text</label>
								<textarea
									id="inspector-body"
									bind:value={selected.body}
									onfocus={changed}
									maxlength="4000"
									rows="5"
									disabled={busy}></textarea>
							{/if}
							{#if sectionRegistry[selected.type].topics}
								{#each draft.topics as topic, index (index)}
									<div class="inspector-topic">
										<label for={'inspector-topic-' + index}>Topic {index + 1}</label>
										<input
											id={'inspector-topic-' + index}
											bind:value={topic.title}
											onfocus={changed}
											maxlength="100"
											disabled={busy}
										/>
										<label for={'inspector-detail-' + index}>Description</label>
										<textarea
											id={'inspector-detail-' + index}
											bind:value={topic.detail}
											onfocus={changed}
											maxlength="1200"
											rows="3"
											disabled={busy}></textarea>
										<button
											type="button"
											class="ui-button"
											disabled={busy}
											onclick={() => {
												changed();
												draft.topics.splice(index, 1);
											}}>Remove topic {index + 1}</button
										>
									</div>
								{/each}
								<button
									class="ui-button"
									type="button"
									disabled={busy || draft.topics.length >= 12}
									onclick={() => {
										changed();
										draft.topics.push({ title: '', detail: '' });
									}}>Add topic</button
								>
							{/if}
						</div>
					{/if}
					{#if selected}
						<div class="inspect-group inspect-buttons">
							{#if !sectionRegistry[selected.type].native}<button
									type="button"
									class="ui-button"
									disabled={busy || !canDuplicate}
									onclick={duplicate}>{selected.type === 'group' ? 'Duplicate group' : 'Duplicate'}</button
								>{/if}
							{#if sectionRegistry[selected.type].required}
								<button type="button" class="ui-button" disabled={busy} onclick={hideSection}>{selected.hidden ? 'Restore section' : 'Hide section'}</button>
							{/if}
							{#if !sectionRegistry[selected.type].required}<button
									type="button"
									class="ui-button"
									disabled={busy}
									onclick={remove}>{selected.type === 'group' ? 'Ungroup components' : 'Remove section'}</button
								>{/if}
						</div>
					{/if}
				{:else}
					<div class="inspect-group">
						<h3>Hiring prompt</h3>
      <label>
       <input type="checkbox" checked={draft.hiringPrompt?.enabled ?? true}
        disabled={busy} onchange={(e) => changeHiring('enabled', e.currentTarget.checked)} />
       Show the hiring prompt
      </label>
      <label for="hiring-target-role">Target role wording</label>
      <input id="hiring-target-role" type="text" required maxlength="64"
       value={draft.hiringPrompt?.targetRole ?? defaultHiringPrompt.targetRole}
       disabled={busy}
       onchange={(e) => {
        if (e.currentTarget.reportValidity()) changeHiring('targetRole', e.currentTarget.value.trim());
       }} />
      <p class="ui-copy">Appears after 20 seconds of visible browsing, once per visit.
       This wording is separate from your employment title.</p>
     </div>
     <div class="inspect-group">
      <h3>Accent colors</h3>
						<p class="ui-copy">
							These colors apply across the portfolio. The canvas theme switch only changes your
							preview.
						</p>
						<label for="design-light">Light mode accent</label>
						<div class="color-value">
							<input
								id="design-light"
								type="color"
								bind:value={draft.palette.light}
								onfocus={changed}
								disabled={busy}
							/><code>{draft.palette.light}</code>
						</div>
						<label for="design-dark">Dark mode accent</label>
						<div class="color-value">
							<input
								id="design-dark"
								type="color"
								bind:value={draft.palette.dark}
								onfocus={changed}
								disabled={busy}
							/><code>{draft.palette.dark}</code>
						</div>
						<button type="button" class="ui-button" disabled={busy} onclick={resetColors}
							>Reset accent colors</button
						>
					</div>
					{#if entry?.published}
						<div class="inspect-group">
							<button
								type="button"
								class="ui-button"
								disabled={busy || dirty}
								onclick={() => persist('restore')}>Restore original public design</button
							>
						</div>
					{/if}
				{/if}
			</aside>
		</div>
	{:else if !error}
		<p class="visual-message" role="status">Loading your portfolio and design…</p>
	{/if}
</section>
