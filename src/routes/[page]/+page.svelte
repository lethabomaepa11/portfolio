<script>
	import Seo from '$lib/custom_components/SEO.svelte';
	import About from '$lib/pages/About.svelte';
 import Contact from '$lib/pages/Contact.svelte';
	import Experience from '$lib/pages/Experience.svelte';
	import Services from '$lib/pages/Services.svelte';
	import Skills from '$lib/pages/Skills.svelte';

	let { data } = $props();

	const pages = [ {key:'about',title:'About',description:'Education, student leadership and my transition to enterprise software development.',component:About},
		{ key: 'skills', title: 'Skills', description: 'View technical capabilities', component: Skills },
		{
			key: 'experience',
			title: 'Experience',
			description: 'View professional experience',
			component: Experience
		},
		{
			key: 'contact',
			title: 'Contact',
			description: 'Get in touch',
			component: Contact
		},
		{ key: 'services', title:'How I work',description:'How I contribute to software development teams', component: Services }
	];

	const currentPage = $derived(pages.find((entry) => entry.key === data.page));
</script>

{#if currentPage}
	<Seo title={currentPage.title} desc={currentPage.description} />
	<currentPage.component pageData={data.data} layerRoute={currentPage.key} />
{:else}
	<div data-part="route-section-wrap" class="section-wrap py-12">
		<div data-part="route-surface-card" class="surface-card text-center">
			<p data-part="route-text-sm" class="text-sm text-muted-foreground">Page not found.</p>
		</div>
	</div>
{/if}
