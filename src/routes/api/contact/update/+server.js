import { json } from '@sveltejs/kit';

export const POST = async ({ request, locals: { supabase } }) => {
	const { contactInfo = {} } = await request.json();
	const update = {
		email: String(contactInfo.email ?? '').trim(),
		phone: String(contactInfo.phone ?? '').trim(),
		linkedin: String(contactInfo.linkedin ?? '').trim(),
		github: String(contactInfo.github ?? '').trim()
	};

	const { error } = await supabase.from('info').update(update).eq('id', 1);
	if (error) {
		return json({ success: false, error: error.message }, { status: 500 });
	}
	return json({ success: true });
};
