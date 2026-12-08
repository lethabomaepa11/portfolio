<script>
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import Button from '$lib/components/ui/button/button.svelte';
	import RichTextEditor from '$lib/custom_components/RichTextEditor.svelte';
	import Toast from '$lib/custom_components/Toast.svelte';
	import { ArrowLeft, Save, LoaderCircle } from 'lucide-svelte';
	import { getContext, onMount } from 'svelte';
	import { canvasContext } from '$lib/portfolio-canvas.js';
	const canvas = getContext(canvasContext);
	import { fly, fade } from 'svelte/transition';

	let projectData = $state({
		state: false,
		type: '',
		project: {
			id: null,
			title: '',
			description: '',
			image: '',
			imageFile: null,
			githubUrl: '',
			demoUrl: '',
			case_study: '',
			technologies: '',
			project_type: 'Personal project',
			status: 'Project',
			summary: '',
			problem: '',
			solution: '',
			contributions: '',
			decisions: '',
			features: '',
			sort_order: 100,
			featured: true,
			confidential: false,
			visibility_note: ''
		}
	});
	let isSaving = $state(false);
	let errors = $state({});

	let toastVisible = $state(false);
	let toastMessage = $state('');
	let toastType = $state('success');

	const showToast = (message, type = 'success') => {
		toastMessage = message;
		toastType = type;
		toastVisible = false;
		queueMicrotask(() => {
			toastVisible = true;
		});
	};

	const validate = () => {
		const e = {};
		if (!projectData.project.title.trim()) e.title = 'Title is required';
		if (!projectData.project.description.trim()) e.description = 'Description is required';
		errors = e;
		return Object.keys(e).length === 0;
	};

	const isEdit = $derived(projectData.type === 'edit');

	const saveProject = async (e) => {
		e.preventDefault();
		if (canvas.active || !validate()) return;

		isSaving = true;
		const fd = new FormData();
		fd.append('title', projectData.project.title.trim());
		fd.append('description', projectData.project.description.trim());
		fd.append('githubUrl', projectData.project.githubUrl);
		fd.append('demoUrl', projectData.project.demoUrl);
		fd.append('case_study', projectData.project.case_study);
		fd.append('technologies', projectData.project.technologies);
		fd.append('project_type', projectData.project.project_type);
		fd.append('status', projectData.project.status);
		fd.append('summary', projectData.project.summary);
		fd.append('problem', projectData.project.problem);
		fd.append('solution', projectData.project.solution);
		fd.append('contributions', projectData.project.contributions);
		fd.append('decisions', projectData.project.decisions);
		fd.append('features', projectData.project.features);
		fd.append('sort_order', String(projectData.project.sort_order));
		fd.append('featured', String(projectData.project.featured));
		fd.append('confidential', String(projectData.project.confidential));
		fd.append('visibility_note', projectData.project.visibility_note);

		if (projectData.project.imageFile) {
			fd.append('image', projectData.project.imageFile);
		}

		try {
			const endpoint = isEdit ? '/api/projects/edit' : '/api/projects/create';
			if (isEdit) fd.append('id', projectData.project.id);

			const response = await fetch(endpoint, { method: 'POST', body: fd });
			const res = await response.json();

			if (res.success) {
				showToast(isEdit ? 'Project updated' : 'Project created');
				localStorage.removeItem('projectData');
				setTimeout(() => goto(resolve('/editor')), 800);
			} else {
				showToast(res.error || 'Failed to save project', 'error');
			}
		} catch {
			showToast('Network error saving project', 'error');
		} finally {
			isSaving = false;
		}
	};

	onMount(() => {
		if (canvas.active) return;
		const saved = localStorage.getItem('projectData');
		if (saved) {
			try {
				const parsed = JSON.parse(saved);
				projectData = {
					state: parsed.state ?? false,
					type: parsed.type ?? '',
					project: {
						id: parsed.project?.id ?? null,
						title: parsed.project?.title ?? '',
						description: parsed.project?.description ?? '',
						image: parsed.project?.image ?? '',
						imageFile: null,
						githubUrl: parsed.project?.githubUrl ?? '',
						demoUrl: parsed.project?.demoUrl ?? '',
						case_study: parsed.project?.case_study ?? '',
						technologies: Array.isArray(parsed.project?.technologies)
							? parsed.project.technologies.join(', ')
							: (parsed.project?.technologies ?? ''),
						project_type: parsed.project?.project_type ?? 'Personal project',
						status: parsed.project?.status ?? 'Project',
						summary: parsed.project?.summary ?? parsed.project?.description ?? '',
						problem: parsed.project?.problem ?? '',
						solution: parsed.project?.solution ?? '',
						contributions: Array.isArray(parsed.project?.contributions)
							? parsed.project.contributions.join('\n')
							: (parsed.project?.contributions ?? ''),
						decisions: Array.isArray(parsed.project?.decisions)
							? parsed.project.decisions.join('\n')
							: (parsed.project?.decisions ?? ''),
						features: Array.isArray(parsed.project?.features)
							? parsed.project.features.join('\n')
							: (parsed.project?.features ?? ''),
						sort_order: parsed.project?.sort_order ?? 100,
						featured: parsed.project?.featured ?? true,
						confidential: parsed.project?.confidential ?? false,
						visibility_note: parsed.project?.visibility_note ?? ''
					}
				};
			} catch {
				/* ignore corrupt data */
			}
		}
	});
</script>

<div class="editor-page-shell mx-auto max-w-3xl p-4 py-8 md:p-8">
	<div class="mb-6 flex items-center justify-between">
		<div class="flex items-center gap-3">
			<Button data-part="workspace-form-action" data-record="project-back"
				onclick={() => goto(resolve('/editor'))}
				variant="ghost"
				size="sm"
				class="text-muted-foreground"
			>
				<ArrowLeft size={18} />
			</Button>
			<h1 class="text-2xl font-bold" data-part="workspace-form-title" data-record="project">{isEdit ? 'Edit' : 'New'} Project</h1>
		</div>
		<Button data-part="workspace-form-action" data-record="project-cancel"
			onclick={() => {
				localStorage.removeItem('projectData');
				goto(resolve('/editor'));
			}}
			variant="ghost"
			size="sm"
			class="text-muted-foreground hover:text-red-500"
		>
			Cancel
		</Button>
	</div>

	<form data-part="workspace-form-panel" data-record="project"
		in:fly={{ y: 16, duration: 320 }}
		out:fade={{ duration: 180 }}
		enctype="multipart/form-data"
		onsubmit={saveProject}
		class="space-y-5 rounded-xl border border-border bg-card p-6"
	>
		<div>
			<label for="title" data-part="workspace-form-field" data-record="project-title" class="mb-1.5 block text-sm font-medium"
				>Title <span class="text-red-500">*</span></label
			>
			<input
				id="title"
				name="title"
				bind:value={projectData.project.title}
				placeholder="Project Title"
				class="w-full rounded-lg border bg-background p-2.5 text-sm {errors.title
					? 'border-red-500'
					: 'border-border'}"
			/>
			{#if errors.title}
				<p class="mt-1 text-xs text-red-500">{errors.title}</p>
			{/if}
		</div>

		<div>
			<label for="description" data-part="workspace-form-field" data-record="project-description" class="mb-1.5 block text-sm font-medium"
				>Description <span class="text-red-500">*</span></label
			>
			<textarea
				id="description"
				name="description"
				bind:value={projectData.project.description}
				placeholder="Project Description"
				rows="4"
				class="h-32 w-full rounded-lg border bg-background p-2.5 text-sm {errors.description
					? 'border-red-500'
					: 'border-border'}"></textarea>
			{#if errors.description}
				<p class="mt-1 text-xs text-red-500">{errors.description}</p>
			{/if}
		</div>

		<div>
			<label for="technologies" data-part="workspace-form-field" data-record="project-technologies" class="mb-1.5 block text-sm font-medium">Technologies</label>
			<input
				id="technologies"
				name="technologies"
				bind:value={projectData.project.technologies}
				placeholder="Svelte, Supabase, Tailwind (comma separated)"
				class="w-full rounded-lg border border-border bg-background p-2.5 text-sm"
			/>
		</div>

		<div class="grid grid-cols-1 gap-4 md:grid-cols-3">
			<div>
				<label for="project_type" data-part="workspace-form-field" data-record="project-project-type" class="mb-1.5 block text-sm font-medium">Project type</label>
				<input
					id="project_type"
					bind:value={projectData.project.project_type}
					placeholder="Open-source product"
					class="w-full rounded-lg border border-border bg-background p-2.5 text-sm"
				/>
			</div>
			<div>
				<label for="status" data-part="workspace-form-field" data-record="project-status" class="mb-1.5 block text-sm font-medium">Status</label>
				<input
					id="status"
					bind:value={projectData.project.status}
					placeholder="Active development"
					class="w-full rounded-lg border border-border bg-background p-2.5 text-sm"
				/>
			</div>
			<div>
				<label for="sort_order" data-part="workspace-form-field" data-record="project-sort-order" class="mb-1.5 block text-sm font-medium">Display order</label>
				<input
					id="sort_order"
					type="number"
					bind:value={projectData.project.sort_order}
					class="w-full rounded-lg border border-border bg-background p-2.5 text-sm"
				/>
			</div>
		</div>

		<fieldset class="space-y-4 rounded-lg border border-border p-4">
			<legend class="px-2 text-sm font-semibold">Structured case study</legend>
			<div>
				<label for="summary" data-part="workspace-form-field" data-record="project-summary" class="mb-1.5 block text-sm font-medium">Summary</label>
				<textarea
					id="summary"
					bind:value={projectData.project.summary}
					rows="3"
					placeholder="A concise, recruiter-facing overview."
					class="w-full rounded-lg border border-border bg-background p-2.5 text-sm"></textarea>
			</div>
			<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
				<div>
					<label for="problem" data-part="workspace-form-field" data-record="project-problem" class="mb-1.5 block text-sm font-medium">Problem</label>
					<textarea
						id="problem"
						bind:value={projectData.project.problem}
						rows="6"
						placeholder="What problem did the project address?"
						class="w-full rounded-lg border border-border bg-background p-2.5 text-sm"></textarea>
				</div>
				<div>
					<label for="solution" data-part="workspace-form-field" data-record="project-solution" class="mb-1.5 block text-sm font-medium">Solution</label>
					<textarea
						id="solution"
						bind:value={projectData.project.solution}
						rows="6"
						placeholder="How did you solve it?"
						class="w-full rounded-lg border border-border bg-background p-2.5 text-sm"></textarea>
				</div>
			</div>
			{#each [{ id: 'contributions', label: 'My contributions', hint: 'One contribution per line' }, { id: 'decisions', label: 'Engineering decisions', hint: 'One decision per line' }, { id: 'features', label: 'Key features', hint: 'One feature per line' }] as field (field.id)}
				<div>
					<label for={field.id} data-part="workspace-form-field" data-record={`project-${field.id}`} class="mb-1.5 block text-sm font-medium">{field.label}</label>
					<textarea
						id={field.id}
						bind:value={projectData.project[field.id]}
						rows="5"
						placeholder={field.hint}
						class="w-full rounded-lg border border-border bg-background p-2.5 text-sm"></textarea>
				</div>
			{/each}
		</fieldset>

		<div class="grid gap-3 rounded-lg border border-border p-4 md:grid-cols-2">
			<label class="flex items-center gap-3 text-sm">
				<input
					type="checkbox"
					bind:checked={projectData.project.featured}
					class="h-4 w-4 rounded border-border"
				/>
				Show this project publicly
			</label>
			<label class="flex items-center gap-3 text-sm">
				<input
					type="checkbox"
					bind:checked={projectData.project.confidential}
					class="h-4 w-4 rounded border-border"
				/>
				Confidential case study
			</label>
			<div class="md:col-span-2">
				<label for="visibility_note" data-part="workspace-form-field" data-record="project-visibility-note" class="mb-1.5 block text-sm font-medium">Visibility note</label
				>
				<input
					id="visibility_note"
					bind:value={projectData.project.visibility_note}
					placeholder="Explain intentionally omitted details when needed."
					class="w-full rounded-lg border border-border bg-background p-2.5 text-sm"
				/>
			</div>
		</div>

		<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
			<div>
				<label for="githubUrl" data-part="workspace-form-field" data-record="project-github-url" class="mb-1.5 block text-sm font-medium">GitHub URL</label>
				<input
					id="githubUrl"
					name="githubUrl"
					bind:value={projectData.project.githubUrl}
					placeholder="https://github.com/..."
					class="w-full rounded-lg border border-border bg-background p-2.5 text-sm"
				/>
			</div>
			<div>
				<label for="demoUrl" data-part="workspace-form-field" data-record="project-demo-url" class="mb-1.5 block text-sm font-medium">Demo URL</label>
				<input
					id="demoUrl"
					name="demoUrl"
					bind:value={projectData.project.demoUrl}
					placeholder="https://demo.example.com"
					class="w-full rounded-lg border border-border bg-background p-2.5 text-sm"
				/>
			</div>
		</div>

		<div>
			<label for="image" data-part="workspace-form-field" data-record="project-image" class="mb-1.5 block text-sm font-medium">Image</label>
			<input
				id="image"
				name="image"
				type="file"
				accept="image/png,image/jpeg,image/webp"
				onchange={(e) => {
					const file = e.target.files[0];
					if (file) {
						projectData.project.imageFile = file;
						projectData.project.image = URL.createObjectURL(file);
					}
				}}
				class="w-full rounded-lg border border-border bg-background text-sm file:mr-3 file:rounded-md file:border-0 file:bg-primary/10 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-primary"
			/>
			{#if projectData.project.image && typeof projectData.project.image === 'string'}
				<div class="mt-2 overflow-hidden rounded-lg border border-border">
					<img src={projectData.project.image} alt="Preview" class="h-40 w-full object-cover" />
				</div>
			{/if}
		</div>

		<div>
			<label for="project-case-study" data-part="workspace-form-field" data-record="project-project-case-study" class="mb-1.5 block text-sm font-medium"
				>Case Study / Long Description</label
			>
			<RichTextEditor
				bind:value={projectData.project.case_study}
				id="project-case-study"
				placeholder="Write a detailed case study..."
			/>
		</div>

		<Button data-part="workspace-form-action" data-record="project-save" type="submit" class="w-full" disabled={isSaving}>
			{#if isSaving}
				<LoaderCircle class="mr-2 h-4 w-4 animate-spin" />
				Saving...
			{:else}
				<Save class="mr-2" size={16} />
				{isEdit ? 'Update' : 'Create'} Project
			{/if}
		</Button>
	</form>
</div>

<Toast bind:visible={toastVisible} message={toastMessage} type={toastType} />
