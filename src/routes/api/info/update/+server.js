import { json } from '@sveltejs/kit';

const MAX_RESUME_BYTES = 10 * 1024 * 1024;

export const POST = async ({ request, locals: { supabase } }) => {
	const formData = await request.formData();
	const about = String(formData.get('about') ?? '').trim();
	const headline = String(formData.get('headline') ?? '').trim();
	const resume = formData.get('resume');

	if (!about || !headline) {
		return json({ success: false, error: 'About and headline are required.' }, { status: 400 });
	}

	const updateFields = { about, headline };
	if (resume instanceof File && resume.size > 0) {
		if (resume.type !== 'application/pdf' || resume.size > MAX_RESUME_BYTES) {
			return json(
				{ success: false, error: 'Use a PDF résumé smaller than 10 MB.' },
				{ status: 400 }
			);
		}

		const filePath = 'resume.pdf';
		const { error: uploadError } = await supabase.storage
			.from('files')
			.upload(filePath, resume, { cacheControl: '3600', upsert: true });

		if (uploadError) {
			return json({ success: false, error: uploadError.message }, { status: 500 });
		}
		updateFields.resume = supabase.storage.from('files').getPublicUrl(filePath).data.publicUrl;
	}

	const { data, error } = await supabase
		.from('info')
		.update(updateFields)
		.eq('id', 1)
		.select()
		.single();

	if (error) {
		return json({ success: false, error: error.message }, { status: 500 });
	}
	return json({ success: true, data });
};
