<script>
	import PortfolioRouteLayers from '$lib/components/portfolio/PortfolioRouteLayers.svelte';
	/* eslint-disable svelte/no-navigation-without-resolve -- Social URLs are external portfolio data. */
	import Button from '$lib/components/ui/button/button.svelte';
	import Input from '$lib/components/ui/input/input.svelte';
	import { trackRecruiterAction } from '$lib/recruiter-tools.js';
	import { AlertTriangle, CheckCheckIcon, Github, Linkedin, Loader2, Send } from 'lucide-svelte';
	import { fade } from 'svelte/transition';

	let { layerRoute, pageData } = $props();
	const info = $derived(pageData?.info ?? {});

	let enquiry = $state('');
	let form = $state({
		name: '',
		email: '',
		message: '',
		subject: 'Thank you for reaching out',
		error: ''
	});

	let statuses = $state({
		loading: false,
		success: false,
		error: false
	});

	const validateForm = () => {
		const errors = [];
		if (!form.name.trim()) errors.push('Please enter your name');
		if (!form.email.trim()) errors.push('Please enter your email');
		if (!form.message.trim()) errors.push('Please enter your message');
		return errors;
	};

	const handleSubmit = async (event) => {
		event.preventDefault();
		statuses.loading = true;
		statuses.success = false;
		statuses.error = false;
		form.error = '';

		const errors = validateForm();
		if (errors.length) {
			form.error = errors.join('\n');
			statuses.error = true;
			statuses.loading = false;
			trackRecruiterAction('contact_form_validation_error', { source: 'contact_section' });
			return;
		}

		try {
			const response = await fetch('/api/contact/message', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					data: {
						name: form.name,
						email: form.email,
						message: enquiry ? '[' + enquiry + '] ' + form.message : form.message
					}
				})
			});
			const result = await response.json();
			if (!response.ok || !result.success) throw new Error(result.error);

			form = {
				name: '',
				email: '',
				message: '',
				subject: 'Thank you for reaching out',
				error: ''
			};
			enquiry = '';
			statuses.success = true;
			trackRecruiterAction('contact_form_submit_success', { source: 'contact_section' });
		} catch (error) {
			statuses.error = true;
			form.error = error?.message || 'Unable to send your message right now.';
			trackRecruiterAction('contact_form_send_error', { source: 'contact_section' });
		} finally {
			statuses.loading = false;
		}
	};
</script>

<section
	id="contact"
	class="section-wrap border-t border-white/10 py-10 md:py-12"
	in:fade={{ duration: 220 }}
>
	<div class="panel">
		<PortfolioRouteLayers route={layerRoute} parts={{ 'contact-details': contactDetails }}>
			<p class="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Contact</p>
			<h2 class="mt-2 text-2xl font-bold md:text-3xl">Start a conversation</h2>
			<p class="mt-3 max-w-2xl text-sm text-muted-foreground">
				Send a message about my work, a role or a project you’d like to discuss.
			</p>
		</PortfolioRouteLayers>

		{#snippet contactDetails()}
			<div class="mt-6 grid gap-8 md:grid-cols-2">
				<div class="space-y-3">
					<div class="item-card">
						<p class="text-xs uppercase tracking-[0.14em] text-muted-foreground">Social</p>
						<div class="mt-2 flex flex-wrap gap-4 text-sm">
							<a
								href={info.linkedin}
								target="_blank"
								rel="noreferrer"
								class="inline-flex items-center gap-2 hover:text-primary"
								onclick={() =>
									trackRecruiterAction('contact_social_linkedin', { source: 'contact_section' })}
							>
								<Linkedin class="h-4 w-4 text-primary" />
								LinkedIn
							</a>
							<a
								href={info.github}
								target="_blank"
								rel="noreferrer"
								class="inline-flex items-center gap-2 hover:text-primary"
								onclick={() =>
									trackRecruiterAction('contact_social_github', { source: 'contact_section' })}
							>
								<Github class="h-4 w-4 text-primary" />
								GitHub
							</a>
						</div>
					</div>
				</div>

				<form onsubmit={handleSubmit} class="item-card space-y-4" aria-label="Contact form">
					<label class="block text-sm"
						>Enquiry type<select
							bind:value={enquiry}
							class="mt-2 block w-full rounded-md border bg-background p-3"
							><option value="">General enquiry</option><option>Employment</option><option
								>Collaboration</option
							></select
						></label
					>
					{#if statuses.loading}
						<div
							class="flex items-center justify-between rounded bg-primary/10 px-3 py-2 text-sm text-primary"
						>
							Sending message...
							<Loader2 class="h-4 w-4 animate-spin" />
						</div>
					{/if}

					{#if statuses.success}
						<div
							class="flex items-center gap-2 rounded bg-green-500/15 px-3 py-2 text-sm text-green-300"
						>
							<CheckCheckIcon class="h-4 w-4" />
							Message sent successfully.
						</div>
					{/if}

					{#if statuses.error}
						<div class="rounded bg-red-500/15 px-3 py-2 text-sm text-red-300">
							<div class="flex items-center gap-2">
								<AlertTriangle class="h-4 w-4" />
								<span>{form.error || 'Something went wrong. Please try again.'}</span>
							</div>
						</div>
					{/if}

					<div>
						<label for="name" class="mb-1 block text-sm">Full Name</label>
						<Input
							id="name"
							bind:value={form.name}
							name="name"
							placeholder="Your name"
							autocomplete="name"
							required
							maxlength="100"
						/>
					</div>
					<div>
						<label for="email" class="mb-1 block text-sm">Email</label>
						<Input
							id="email"
							bind:value={form.email}
							name="email"
							type="email"
							placeholder="you@company.com"
							autocomplete="email"
							required
							maxlength="254"
						/>
					</div>
					<div>
						<label for="message" class="mb-1 block text-sm">Message</label>
						<textarea
							id="message"
							bind:value={form.message}
							name="message"
							rows="5"
							placeholder="Tell me about the role, team, or problem you are solving..."
							required
							minlength="10"
							maxlength="5000"
							class="w-full rounded-md border border-border bg-background p-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
						></textarea>
					</div>
					<Button type="submit" class="w-full" disabled={statuses.loading}>
						<Send class="h-4 w-4" />
						Send Message
					</Button>
				</form>
			</div>
		{/snippet}

	</div>
</section>
