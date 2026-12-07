<script>
	import { page } from '$app/state';

	let {
		title,
		desc,
		description,
		img = '/android/android-launchericon-512-512.png',
		type = 'website',
		noindex = false
	} = $props();

	const siteUrl = 'https://lethabomaepa.netlify.app';
	const metaDescription = $derived(
		desc ||
			description ||
			'Lethabo Maepa’s professional experience, education and software projects in South Africa.'
	);
	const pageTitle = $derived(title === 'Lethabo Maepa' ? title : `${title} | Lethabo Maepa`);
	const canonicalUrl = $derived(`${siteUrl}${page.url.pathname}`);
	const imageUrl = $derived(
		img?.startsWith('http')
			? img
			: `${siteUrl}${img || '/android/android-launchericon-512-512.png'}`
	);
</script>

<svelte:head>
	<title>{pageTitle}</title>
	<meta name="description" content={metaDescription} />
	{#if noindex}<meta name="robots" content="noindex, nofollow" />{/if}

	<meta property="og:type" content={type} />
	<meta property="og:site_name" content="Lethabo Maepa" />
	<meta property="og:locale" content="en_ZA" />
	<meta property="og:title" content={pageTitle} />
	<meta property="og:description" content={metaDescription} />
	<meta property="og:image" content={imageUrl} />
	<meta property="og:image:alt" content={`${title} - Lethabo Maepa`} />
	<meta property="og:url" content={canonicalUrl} />

	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={pageTitle} />
	<meta name="twitter:description" content={metaDescription} />
	<meta name="twitter:image" content={imageUrl} />
	<meta name="twitter:image:alt" content={`${title} - Lethabo Maepa`} />

	<link rel="canonical" href={canonicalUrl} />
	<link rel="alternate" hreflang="en-ZA" href={canonicalUrl} />
	<link rel="alternate" hreflang="x-default" href={canonicalUrl} />
	<link rel="sitemap" type="application/xml" href="/sitemap.xml" />
</svelte:head>
