import { randomUUID } from 'node:crypto';
import { MAX_RESUME_BYTES } from '../resume-upload.js';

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

export async function replacePortfolioResume(supabase, file) {
	if (!(file instanceof File) || file.size === 0 || file.size > MAX_RESUME_BYTES) {
		return { status: 400, error: 'Choose a PDF no larger than 4 MB.' };
	}
	const signature = new TextDecoder().decode(await file.slice(0, 5).arrayBuffer());
	if (signature !== '%PDF-') return { status: 400, error: 'Choose a valid PDF.' };

	const bucket = supabase.storage.from('files');
	const path = 'resumes/' + randomUUID() + '.pdf';
	const { error: uploadError } = await bucket.upload(path, file, {
		cacheControl: '3600',
		contentType: 'application/pdf',
		upsert: false
	});
	if (uploadError)
		return { status: 502, error: 'Could not upload the PDF. The current CV link was not changed.' };

	const { publicUrl } = bucket.getPublicUrl(path).data;
	const { error: updateError } = await supabase
		.from('info')
		.update({ resume: publicUrl })
		.eq('id', 1)
		.select('resume')
		.single();
	if (updateError)
		return {
			status: 502,
			error: 'Could not confirm the new CV link. Reload the editor before retrying.'
		};
	return { status: 200, resume: publicUrl };
}
