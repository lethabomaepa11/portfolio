import { json } from '@sveltejs/kit';

export const POST = async ({ request, locals: { supabase } }) => {
	let id;
	try {
		({ id } = await request.json());
	} catch {
		return json({ success: false, error: 'Invalid request.' }, { status: 400 });
	}
	if (
		!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
			String(id ?? '')
		)
	) {
		return json({ success: false, error: 'A valid project id is required.' }, { status: 400 });
	}
	const { error } = await supabase.from('projects').delete().eq('id', id);
	if (error) {
		return json({ success: false, error: error.message }, { status: 500 });
	}
	return json({ success: true });
};
