import { json } from '@sveltejs/kit';
import { hasEditorSession } from '$lib/server/editor-auth.js';
import { editorDesign, saveDesign } from '$lib/server/portfolio-design.js';

const reply = ({ status = 200, ...body }) =>
	json(body, { status, headers: { 'cache-control': 'private, no-store' } });
const authorized = ({ locals, cookies }) =>
	locals.supabase && hasEditorSession({ supabase: locals.supabase, cookies });
const denied = () => reply({ status: 401, error: 'Editor authentication required.' });

export async function GET(event) {
	if (!(await authorized(event))) return denied();
	return reply(await editorDesign(event.locals.supabase));
}
export async function POST(event) {
	if (!(await authorized(event))) return denied();
	let body;
	try {
		body = await event.request.json();
	} catch {
		return reply({ status: 400, error: 'Invalid request.' });
	}
	return reply(await saveDesign(event.locals.supabase, body));
}
