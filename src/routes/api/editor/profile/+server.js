import { json } from '@sveltejs/kit';
import { hasEditorSession } from '$lib/server/editor-auth.js';
import { readEditorProfile, writeEditorProfile } from '$lib/server/portfolio-profile.js';

const reply = ({ status = 200, ...data }) =>
	json(data, { status, headers: { 'cache-control': 'private, no-store' } });
const unauthorized = () => reply({ status: 401, error: 'Editor authentication required.' });

export async function GET({ locals: { supabase }, cookies }) {
	if (!supabase || !(await hasEditorSession({ supabase, cookies }))) return unauthorized();
	return reply(await readEditorProfile(supabase));
}

export async function POST({ locals: { supabase }, cookies, request }) {
	if (!supabase || !(await hasEditorSession({ supabase, cookies }))) return unauthorized();
	let body;
	try {
		body = await request.json();
	} catch {
		return reply({ status: 400, error: 'Invalid request.' });
	}
	return reply(await writeEditorProfile(supabase, body));
}
