<script>
	import Services from '$lib/pages/Services.svelte';
	let { data } = $props();
</script>

<Services pageData={data.data} />
