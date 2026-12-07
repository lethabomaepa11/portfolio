<script>
	import Button from '$lib/components/ui/button/button.svelte';
	import { FileText, ExternalLink, Upload } from 'lucide-svelte';
	import { MAX_RESUME_BYTES } from '$lib/resume-upload.js';

	let { currentResume = null } = $props();
	let published = $state(null);
	let selected = $state(null);
	let input = $state(null);
	let viewerOpen = $state(false);
	let saving = $state(false);
	let notice = $state('');
	let error = $state('');
	const hosted = $derived(published ?? currentResume);

	function selectFile(event) {
		notice = '';
		error = '';
		selected = event.currentTarget.files?.[0] ?? null;
		if (!selected) return;
		if (!selected.name.toLowerCase().endsWith('.pdf') || selected.size > MAX_RESUME_BYTES) {
			error = 'Choose a PDF no larger than 4 MB.';
			selected = null;
			event.currentTarget.value = '';
		}
	}

	function clearFile() {
		selected = null;
		if (input) input.value = '';
	}

	async function publish(event) {
		event.preventDefault();
		if (!selected || saving) return;
		saving = true;
		notice = '';
		error = '';
		try {
			const form = new FormData();
			form.append('resume', selected);
			const response = await fetch('/api/editor/resume', { method: 'POST', body: form });
			const result = await response.json().catch(() => ({}));
			if (!response.ok || !result.resume) {
				error =
					result.error || 'Could not publish the PDF. Check the current link before retrying.';
				return;
			}
			published = result.resume;
			clearFile();
			notice = 'New CV published. The viewer now shows the public file.';
		} catch {
			error = 'The connection dropped. Reload the editor to check your current CV before retrying.';
		} finally {
			saving = false;
		}
	}
</script>

<section data-part="resumecard-studio-card" class="studio-card studio-card__pad min-w-0" aria-labelledby="resume-editor-title">
	<div data-part="resumecard-mb-4" class="mb-4 flex items-start gap-3">
		<span data-part="resumecard-studio-lock" class="studio-lock"><FileText size={20} aria-hidden="true" /></span>
		<div data-part="resumecard-div">
			<h2 data-part="resumecard-text-xl" id="resume-editor-title" class="text-xl font-semibold">Public CV</h2>
			<p data-part="resumecard-mt-1" class="mt-1 text-sm text-muted-foreground">
				This is the PDF visitors open from your portfolio.
			</p>
		</div>
	</div>

	{#if hosted}
		<div data-part="resumecard-mb-4-2" class="mb-4 rounded-xl border bg-muted/20 p-3.5">
			<div data-part="resumecard-mb-3" class="mb-3 flex items-center justify-between gap-3">
				<div data-part="resumecard-div-2">
					<p data-part="resumecard-text-sm" class="text-sm font-semibold">Current document</p>
					<p data-part="resumecard-text-xs" class="text-xs text-muted-foreground">Hosted in Supabase</p>
				</div>
				<span data-part="resumecard-studio-pill" class="studio-pill is-public">PDF</span>
			</div>
			<div data-part="resumecard-div-3" class="flex flex-wrap items-center gap-3">
				<Button
					type="button"
					variant="outline"
					aria-expanded={viewerOpen}
					aria-controls="current-cv-viewer"
					onclick={() => (viewerOpen = !viewerOpen)}
				>
					{viewerOpen ? 'Hide current CV' : 'Preview current CV'}
				</Button>
				<a data-part="resumecard-inline-flex"
					href={hosted}
					target="_blank"
					rel="noopener noreferrer"
					class="inline-flex items-center gap-1.5 text-sm font-medium text-primary underline underline-offset-4"
				>
					Open PDF <ExternalLink size={14} aria-hidden="true" />
				</a>
			</div>
		</div>
		<div data-part="resumecard-mb-5" id="current-cv-viewer" hidden={!viewerOpen} class="mb-5">
			{#if viewerOpen}
				<iframe data-part="resumecard-iframe"
					title="Currently hosted CV"
					src={hosted}
					class="h-[65vh] min-h-80 w-full rounded-lg border bg-background"
				></iframe>
				<p data-part="resumecard-mt-2" class="mt-2 text-sm text-muted-foreground">
					If the PDF doesn’t render here, use Open PDF above.
				</p>
			{/if}
		</div>
	{:else}
		<p data-part="resumecard-mb-4-3" class="mb-4 rounded-md border p-3 text-sm text-muted-foreground">
			No public Supabase PDF is linked.
		</p>
	{/if}

	<form data-part="resumecard-space-y-3" onsubmit={publish} class="space-y-3 border-t pt-4" aria-busy={saving}>
		<label data-part="resumecard-block" for="editor-resume-file" class="block text-sm font-semibold"
			>Choose a replacement PDF</label
		>
		<input data-part="resumecard-w-full"
			id="editor-resume-file"
			bind:this={input}
			onchange={selectFile}
			disabled={saving}
			class="w-full min-w-0 rounded-lg border border-dashed bg-background text-sm file:mr-3 file:border-0 file:bg-primary/10 file:px-3 file:py-2.5 file:font-medium file:text-primary"
			type="file"
			accept=".pdf,application/pdf"
			aria-describedby="editor-resume-help"
		/>
		<p data-part="resumecard-text-sm-2" id="editor-resume-help" class="text-sm text-muted-foreground">
			PDF up to 4 MB. Choosing a file does not change the public CV.
		</p>
		{#if selected}
			<p data-part="resumecard-break-all" class="break-all text-sm"><strong data-part="resumecard-strong">{selected.name}</strong> is selected but not public.</p>
		{/if}
		{#if error}<p data-part="resumecard-text-sm-3" role="alert" class="text-sm text-red-600 dark:text-red-300">{error}</p>{/if}
		{#if notice}<p data-part="resumecard-text-sm-4" role="status" class="text-sm text-muted-foreground">{notice}</p>{/if}
		<div data-part="resumecard-div-4" class="flex flex-wrap gap-2">
			<Button type="submit" disabled={!selected || saving}>
				<Upload size={16} aria-hidden="true" />
				{saving ? 'Publishing…' : 'Publish new CV'}
			</Button>
			{#if selected}<Button type="button" variant="ghost" onclick={clearFile} disabled={saving}
					>Clear selection</Button
				>{/if}
		</div>
	</form>
</section>
