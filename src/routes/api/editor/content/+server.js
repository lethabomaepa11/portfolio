import { json } from '@sveltejs/kit';
import { hasEditorSession } from '$lib/server/editor-auth.js';
import {
	readEditorPortfolioEntries,
	writeEditorPortfolioEntry
} from '$lib/server/portfolio-entries.js';

const headers = { 'cache-control': 'private, no-store' };
const reply = ({ status = 200, ...data }) => json(data, { status, headers });
const unauthorized = () => reply({ status: 401, error: 'Editor authentication required.' });

export async function GET({ locals: { supabase }, cookies }) {
	if (!supabase || !(await hasEditorSession({ supabase, cookies }))) return unauthorized();
	return reply(await readEditorPortfolioEntries(supabase));
}

export async function POST({ locals: { supabase }, cookies, request }) {
	if (!supabase || !(await hasEditorSession({ supabase, cookies }))) return unauthorized();
	let body;
	try {
		body = await request.json();
	} catch {
		return reply({ status: 400, error: 'Invalid request.' });
	}
	return reply(await writeEditorPortfolioEntry(supabase, body));
}
