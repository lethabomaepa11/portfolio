<script>
	import Button from '$lib/components/ui/button/button.svelte';
	import Input from '$lib/components/ui/input/input.svelte';
	import ConfirmDialog from '$lib/custom_components/ConfirmDialog.svelte';
	import Toast from '$lib/custom_components/Toast.svelte';
	import Loading from '$lib/custom_components/Loading.svelte';
	import ResumeCard from '$lib/components/portfolio/ResumeCard.svelte';
	import ContentEditor from '$lib/components/portfolio/ContentEditor.svelte';

	import {
		Plus,
		Trash,
		Edit,
		Save,
		ChevronDown,
		BriefcaseBusiness,
		Contact,
		FolderCode,
		HelpingHand,
		House,
		NotebookPen,
		User,
		X
	} from 'lucide-svelte';
	import { auth } from '$lib/state.svelte.js';
	import { goto } from '$app/navigation';

	let { data } = $props();
	let projects = $state([]);
	let skills = $state([]);
	let aboutInfo = $state({ about: '', headline: '' });
	let recordsLoading = $state(true);
	let recordsError = $state('');
	let retry = $state(0);
	let publicProjectIds = $state([]);
	let projectQuery = $state('');
	const filteredProjects = $derived.by(() => {
		const query = projectQuery.trim().toLowerCase();
		return projects.filter((p) =>
			[p.title, p.slug].some((value) =>
				String(value ?? '')
					.toLowerCase()
					.includes(query)
			)
		);
	});
	let contactInfo = $state({});
	let isLoading = $state(false);

	const sections = [
		{
			id: 'home',
			label: 'Profile',
			title: 'Profile & CV',
			description: 'Preview the PDF visitors see, or update it without touching your profile copy.',
			icon: House
		},
		{
			id: 'content',
			label: 'Work',
			title: 'Work & experience',
			description:
				'Edit case studies and timeline entries. Drafts stay private until you publish them.',
			icon: BriefcaseBusiness
		},
		{
			id: 'projects',
			label: 'Projects',
			title: 'Projects',
			description: 'Find project records and see which ones appear on your public portfolio.',
			icon: FolderCode
		},
		{
			id: 'blog',
			label: 'Blog',
			title: 'Blog posts',
			description: 'Manage drafts and published posts.',
			icon: NotebookPen
		},
		{
			id: 'contact',
			label: 'Contact',
			title: 'Contact details',
			description:
				'Manage stored contact records. Public links and email routing are configured separately.',
			icon: Contact
		}
	];
	let activeTab = $state('home');
	let contentEditor = $state();
	const currentSection = $derived(
		sections.find((section) => section.id === activeTab) ?? sections[0]
	);
	function selectSection(id) {
		if (activeTab === id || (activeTab === 'content' && contentEditor && !contentEditor.canLeave()))
			return;
		activeTab = id;
		if (id === 'blog') void fetchBlogPosts();
	}
	function editProject(project) {
		localStorage.setItem(
			'projectData',
			JSON.stringify({ state: true, type: 'edit', project: { ...project, image: '' } })
		);
		goto('/editor/project');
	}

	let newSkill = $state('');

	let blogPosts = $state([]);
	let blogLoading = $state(false);

	// Confirm dialog state
	let confirmOpen = $state(false);
	let confirmTitle = $state('');
	let confirmMessage = $state('');
	let confirmAction = $state(null);

	// Toast state
	let toastVisible = $state(false);
	let toastMessage = $state('');
	let toastType = $state('success');

	const showToast = (message, type = 'success') => {
		toastMessage = message;
		toastType = type;
		toastVisible = false;
		// Use microtask to restart animation
		queueMicrotask(() => {
			toastVisible = true;
		});
	};

	const confirmThen = (title, message, fn) => {
		confirmTitle = title;
		confirmMessage = message;
		confirmAction = fn;
		confirmOpen = true;
	};

	const deleteProject = async (id) => {
		isLoading = true;
		try {
			const response = await fetch('/api/projects/delete', {
				method: 'POST',
				body: JSON.stringify({ id })
			});
			const res = await response.json();
			if (res.success) {
				projects = projects.filter((p) => p.id !== id);
				publicProjectIds = publicProjectIds.filter((projectId) => projectId !== id);
				showToast('Project deleted');
			} else {
				showToast(res.error || 'Failed to delete project', 'error');
			}
		} catch {
			showToast('Network error deleting project', 'error');
		} finally {
			isLoading = false;
		}
	};

	const fetchBlogPosts = async () => {
		blogLoading = true;
		try {
			const res = await fetch('/api/blog/list');
			const json = await res.json();
			blogPosts = json.posts ?? [];
		} catch {
			blogPosts = [];
			showToast('Failed to load blog posts', 'error');
		} finally {
			blogLoading = false;
		}
	};

	const deleteBlogPost = async (id) => {
		try {
			const res = await fetch('/api/blog/delete', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ id })
			});
			const result = await res.json();
			if (result.success) {
				blogPosts = blogPosts.filter((p) => p.id !== id);
				showToast('Blog post deleted');
			} else {
				showToast(result.error || 'Failed to delete post', 'error');
			}
		} catch {
			showToast('Network error deleting post', 'error');
		}
	};

	const updateInfo = async (e) => {
		e.preventDefault();
		isLoading = true;
		try {
			const formData = new FormData();
			formData.append('id', 1);
			formData.append('about', aboutInfo.about);
			formData.append('headline', aboutInfo.headline);
			const response = await fetch('/api/info/update', {
				method: 'POST',
				body: formData
			});
			const res = await response.json();
			if (res.success) {
				showToast('Stored profile notes saved');
			} else {
				showToast(res.error || 'Failed to update info', 'error');
			}
		} catch {
			showToast('Network error updating info', 'error');
		} finally {
			isLoading = false;
		}
	};

	const updateContactInfo = async (e) => {
		e.preventDefault();
		isLoading = true;
		try {
			const response = await fetch('/api/contact/update', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					contactInfo: {
						email: contactInfo.email,
						phone: contactInfo.phone,
						linkedin: contactInfo.linkedin,
						github: contactInfo.github
					}
				})
			});
			const res = await response.json();
			if (res.success) {
				showToast('Stored contact details saved');
			} else {
				showToast(res.error || 'Failed to update contact', 'error');
			}
		} catch {
			showToast('Network error updating contact', 'error');
		} finally {
			isLoading = false;
		}
	};

	const addSkill = async () => {
		const trimmed = newSkill.trim();
		if (!trimmed) return;
		try {
			const res = await fetch('/api/skills/create', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ skill: { skill: trimmed } })
			});
			const json = await res.json();
			if (json.success) {
				skills = [...skills, json.data];
				newSkill = '';
				showToast('Skill added');
			} else {
				showToast(json.error || 'Failed to add skill', 'error');
			}
		} catch {
			showToast('Network error adding skill', 'error');
		}
	};

	const deleteSkill = async (id) => {
		try {
			const res = await fetch('/api/skills/delete', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ id })
			});
			const json = await res.json();
			if (json.success) {
				skills = skills.filter((s) => s.id !== id);
				showToast('Skill removed');
			} else {
				showToast(json.error || 'Failed to remove skill', 'error');
			}
		} catch {
			showToast('Network error removing skill', 'error');
		}
	};

	async function loadRecords(signal, _attempt) {
		recordsLoading = true;
		recordsError = '';
		try {
			const response = await fetch('/api/editor/projects', { signal });
			if (!response.ok) throw new Error('Editor records unavailable');
			const rows = await response.json();
			if (signal.aborted) return;
			projects = rows.projects ?? [];
			publicProjectIds = rows.publicProjectIds ?? [];
			skills = rows.skills ?? [];
			contactInfo = { ...rows.info };
			aboutInfo = { about: rows.info?.about ?? '', headline: rows.info?.headline ?? '' };
		} catch {
			if (!signal.aborted)
				recordsError = 'Could not load the editor records. Your saved data has not changed.';
		} finally {
			if (!signal.aborted) recordsLoading = false;
		}
	}

	$effect(() => {
		if (!auth.isAuthenticated) return;
		const controller = new AbortController();
		void loadRecords(controller.signal, retry);
		return () => controller.abort();
	});
</script>

<title>Editor | Lethabo Maepa</title>

{#if isLoading}
	<Loading />
{/if}

<div class="studio-board">
	<header class="studio-hero">
		<div>
			<span class="studio-kicker">Portfolio Studio</span>
			<h1 id="studio-section-heading">{currentSection.title}</h1>
			<p>{currentSection.description}</p>
		</div>
		{#if !recordsLoading && !recordsError && activeTab === 'home'}
			<div class="studio-hero__meta">
				<span class="studio-pill is-public"
					>{publicProjectIds.length} public {publicProjectIds.length === 1
						? 'project'
						: 'projects'}</span
				>
				{#if data?.data?.info?.resume}<span class="studio-pill">Supabase CV linked</span>{/if}
			</div>
		{/if}
	</header>
	<aside class="studio-rail">
		<span class="studio-kicker">Workspace</span>
		<nav class="studio-nav" aria-label="Editor sections">
			{#each sections as item (item.id)}
				<button
					type="button"
					aria-current={activeTab === item.id ? 'true' : undefined}
					onclick={() => selectSection(item.id)}
				>
					<item.icon size={18} aria-hidden="true" /> <span>{item.label}</span>
				</button>
			{/each}
		</nav>
		<p class="studio-rail__note">
			Public copy is reviewed in GitHub. Private notes stay in the editor.
		</p>
	</aside>

	<section class="studio-content" aria-labelledby="studio-section-heading">
		{#if activeTab === 'content'}
			<ContentEditor bind:this={contentEditor} />
		{:else if recordsLoading}
			<p class="studio-card studio-card__pad text-sm text-muted-foreground" role="status">
				Loading your editor records…
			</p>
		{:else if recordsError}
			<div class="studio-card studio-card__pad">
				<p role="alert">{recordsError}</p>
				<Button class="mt-3" onclick={() => retry++}>Retry</Button>
			</div>
		{:else if activeTab === 'home' && !isLoading}
			<div class="studio-grid">
				<ResumeCard currentResume={data?.data?.info?.resume ?? null} />
				<div class="studio-stack">
					<details class="studio-card studio-fold">
						<summary
							><span>Profile notes<small>Private notes · not live</small></span><ChevronDown
								size={16}
								aria-hidden="true"
							/></summary
						>
						<form onsubmit={updateInfo} class="studio-card__pad space-y-4">
							<p class="text-sm text-muted-foreground">
								These notes do not overwrite the reviewed headline or About page.
							</p>
							<div>
								<label for="about" class="mb-1.5 block text-sm font-medium">About</label>
								<textarea
									id="about"
									class="w-full rounded-lg border border-border bg-background p-3 text-sm"
									rows="5"
									placeholder="Write your about section..."
									bind:value={aboutInfo.about}></textarea>
							</div>
							<div>
								<label for="headline" class="mb-1.5 block text-sm font-medium">Headline</label>
								<input
									id="headline"
									class="w-full rounded-lg border border-border bg-background p-3 text-sm"
									placeholder="e.g. Full-Stack Developer"
									bind:value={aboutInfo.headline}
								/>
							</div>
							<Button type="submit" class="w-full md:w-auto"
								><Save class="mr-2" size={16} /> Save notes</Button
							>
						</form>
					</details>
					<details class="studio-card studio-fold">
						<summary
							><span>Stored skills<small>{skills.length} saved · not live</small></span><ChevronDown
								size={16}
								aria-hidden="true"
							/></summary
						>
						<div class="studio-card__pad">
							<p class="mb-4 text-sm text-muted-foreground">
								The public skills list is reviewed separately in GitHub.
							</p>
							<div class="mb-4 flex gap-2">
								<input
									bind:value={newSkill}
									class="flex-1 rounded-lg border border-border bg-background p-2.5 text-sm"
									placeholder="Add a new skill..."
									onkeydown={(e) => {
										if (e.key === 'Enter') {
											e.preventDefault();
											addSkill();
										}
									}}
								/>
								<Button onclick={addSkill} disabled={!newSkill.trim()}>
									<Plus class="mr-2" size={16} /> Add
								</Button>
							</div>
							{#if skills.length === 0}
								<p class="text-sm text-muted-foreground">
									No skills yet. Add your first one above.
								</p>
							{:else}
								<div class="flex flex-wrap gap-2">
									{#each skills as skill (skill.id)}
										<div
											class="group flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-sm"
										>
											{skill.skill ?? skill}
											<button
												type="button"
												onclick={() => deleteSkill(skill.id)}
												class="rounded-full p-0.5 text-muted-foreground opacity-0 transition-opacity hover:text-red-500 group-hover:opacity-100"
												aria-label="Remove {skill.skill ?? skill}"
											>
												<X size={12} />
											</button>
										</div>
									{/each}
								</div>
							{/if}
						</div>
					</details>
				</div>
			</div>
		{:else if activeTab === 'projects' && !isLoading}
			<div class="studio-stack">
				<div class="studio-card studio-card__pad">
					<div class="flex flex-wrap items-end justify-between gap-3">
						<div class="min-w-0 flex-1">
							<label for="project-query" class="mb-1.5 block text-sm font-semibold"
								>Find a project</label
							>
							<input
								id="project-query"
								type="search"
								bind:value={projectQuery}
								placeholder="Search title or slug"
								class="w-full rounded-lg border bg-background p-2.5 text-base sm:text-sm"
							/>
						</div>
						<Button onclick={() => goto('/editor/project')}><Plus size={16} /> Add project</Button>
					</div>
					<p class="mt-3 text-sm text-muted-foreground">
						{filteredProjects.length} shown · {publicProjectIds.length} public of {projects.length}
						stored
					</p>
				</div>
				{#if filteredProjects.length === 0}
					<div class="studio-card studio-card__pad text-sm text-muted-foreground">
						{projects.length ? 'No projects match your search.' : 'No projects yet.'}
					</div>
				{:else}
					<div class="studio-projects">
						{#each filteredProjects as project (project.id)}
							{@const isPublic = publicProjectIds.includes(project.id)}
							<article class="studio-card">
								<div class="studio-project-cover">
									{#if project.image}<img src={project.image} alt="" loading="lazy" />
									{:else}<FolderCode size={30} aria-hidden="true" />{/if}
								</div>
								<div class="space-y-2 p-4">
									<span class="studio-pill" class:is-public={isPublic}
										>{project.confidential
											? 'Confidential'
											: isPublic
												? 'Public'
												: 'Not public'}</span
									>
									<h2 class="break-words text-base font-semibold">{project.title}</h2>
									<p class="line-clamp-2 text-sm text-muted-foreground">{project.description}</p>
								</div>
								<div class="studio-project-actions">
									<Button variant="outline" size="sm" onclick={() => editProject(project)}
										><Edit size={14} /> Edit</Button
									>
									{#if isPublic}<a
											class="studio-tool"
											href={'/projects/' + encodeURIComponent(project.slug)}>View</a
										>{/if}
									<Button
										variant="ghost"
										size="sm"
										class="ml-auto text-destructive"
										onclick={() =>
											confirmThen(
												'Delete project',
												'Permanently delete "' + project.title + '"?',
												() => deleteProject(project.id)
											)}><Trash size={14} /> Delete</Button
									>
								</div>
							</article>
						{/each}
					</div>
				{/if}
			</div>
		{:else if activeTab === 'contact' && !isLoading}
			<form onsubmit={updateContactInfo} class="studio-card studio-card__pad max-w-2xl space-y-5">
				<h2 class="text-xl font-semibold">Stored contact details</h2>
				<p class="text-sm text-muted-foreground">
					These fields do not change the reviewed public links or the Brevo delivery address.
				</p>
				<div>
					<label for="email" class="mb-1.5 block text-sm font-medium">Email</label>
					<input
						id="email"
						name="email"
						type="email"
						bind:value={contactInfo.email}
						class="w-full rounded-lg border border-border bg-background p-2.5 text-sm"
					/>
				</div>
				<div>
					<label for="phone" class="mb-1.5 block text-sm font-medium">Phone</label>
					<input
						id="phone"
						name="phone"
						bind:value={contactInfo.phone}
						class="w-full rounded-lg border border-border bg-background p-2.5 text-sm"
					/>
				</div>
				<div>
					<label for="linkedin" class="mb-1.5 block text-sm font-medium">LinkedIn</label>
					<input
						id="linkedin"
						name="linkedin"
						type="url"
						bind:value={contactInfo.linkedin}
						class="w-full rounded-lg border border-border bg-background p-2.5 text-sm"
						placeholder="https://linkedin.com/in/..."
					/>
				</div>
				<div>
					<label for="github" class="mb-1.5 block text-sm font-medium">GitHub</label>
					<input
						id="github"
						name="github"
						type="url"
						bind:value={contactInfo.github}
						class="w-full rounded-lg border border-border bg-background p-2.5 text-sm"
						placeholder="https://github.com/..."
					/>
				</div>
				<Button type="submit" class="w-full md:w-auto"
					><Save class="mr-2" size={16} /> Save Contact Info</Button
				>
			</form>
		{:else if activeTab === 'blog'}
			<div class="mb-20">
				<div class="mb-6 flex items-center justify-between">
					<h2 class="text-xl font-semibold">Manage Blog Posts</h2>
					<Button onclick={() => goto('/editor/blog')}>
						<Plus class="mr-2" size={16} /> Add Post
					</Button>
				</div>

				{#if blogLoading}
					<div class="flex items-center justify-center py-12">
						<p class="text-sm text-muted-foreground">Loading posts...</p>
					</div>
				{:else if blogPosts.length === 0}
					<div class="rounded-xl border border-border bg-card p-12 text-center">
						<p class="text-sm text-muted-foreground">No blog posts yet.</p>
					</div>
				{:else}
					<div class="space-y-3">
						{#each blogPosts as post (post.id)}
							<div
								class="flex items-center justify-between rounded-lg border border-border bg-card p-4 transition-colors hover:bg-muted/30"
							>
								<div class="min-w-0 flex-1">
									<div class="flex items-center gap-2">
										<h3 class="font-semibold">{post.title}</h3>
										<span
											class="rounded-full px-2 py-0.5 text-xs font-medium {post.published
												? 'bg-green-500/10 text-green-600'
												: 'bg-yellow-500/10 text-yellow-600'}"
										>
											{post.published ? 'Published' : 'Draft'}
										</span>
									</div>
									<p class="mt-0.5 truncate text-sm text-muted-foreground">/{post.slug}</p>
									<div class="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
										<span>{post.view_count ?? 0} views</span>
										<span>&middot;</span>
										<span>{new Date(post.created_at).toLocaleDateString()}</span>
									</div>
								</div>
								<div class="flex gap-2">
									<Button
										size="sm"
										variant="outline"
										onclick={() => {
											localStorage.setItem(
												'blogPostData',
												JSON.stringify({
													id: post.id,
													title: post.title,
													slug: post.slug,
													excerpt: post.excerpt || '',
													content: post.content || '',
													cover_image: post.cover_image || '',
													tags: (post.tags ?? []).join(', '),
													published: post.published
												})
											);
											goto('/editor/blog');
										}}
									>
										<Edit size={14} />
									</Button>
									<Button
										size="sm"
										variant="outline"
										onclick={() =>
											confirmThen('Delete Blog Post', `Permanently delete "${post.title}"?`, () =>
												deleteBlogPost(post.id)
											)}
									>
										<Trash size={14} />
									</Button>
								</div>
							</div>
						{/each}
					</div>
				{/if}
			</div>
		{/if}
	</section>
</div>

<ConfirmDialog
	bind:open={confirmOpen}
	title={confirmTitle}
	message={confirmMessage}
	onConfirm={confirmAction ?? (() => {})}
/>

<Toast bind:visible={toastVisible} message={toastMessage} type={toastType} />
