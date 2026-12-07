export async function loadPortfolioResume(supabase) {
	if (!supabase) return null;
	const { data, error } = await supabase.from('info').select('resume').eq('id', 1).maybeSingle();
	if (error || typeof data?.resume !== 'string' || !data.resume.trim()) return null;

	try {
		const url = new URL(data.resume);
		const storage = new URL(
			supabase.storage.from('files').getPublicUrl('resume.pdf').data.publicUrl
		);
		const bucketPath = storage.pathname.slice(0, storage.pathname.lastIndexOf('/') + 1);
		if (
			url.protocol === 'https:' &&
			url.origin === storage.origin &&
			!url.username &&
			!url.password &&
			url.pathname.startsWith(bucketPath) &&
			url.pathname.toLowerCase().endsWith('.pdf')
		) {
			return url.origin + url.pathname;
		}
	} catch {
		// Hide the CV link if the configured value is not a public PDF URL.
	}
	return null;
}
