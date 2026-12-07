import { json } from '@sveltejs/kit';
import { hasEditorSession } from '$lib/server/editor-auth.js';
import { replacePortfolioResume } from '$lib/server/portfolio-resume.js';

export async function POST({ locals: { supabase }, cookies, request }) {
	const headers = { 'cache-control': 'private, no-store' };
	if (!supabase || !(await hasEditorSession({ supabase, cookies }))) {
		return json({ error: 'Sign in to update your CV.' }, { status: 401, headers });
	}
	let form;
	try {
		form = await request.formData();
	} catch {
		return json({ error: 'Could not read the uploaded file.' }, { status: 400, headers });
	}
	const { status, ...result } = await replacePortfolioResume(supabase, form.get('resume'));
	return json(result, { status, headers });
}
