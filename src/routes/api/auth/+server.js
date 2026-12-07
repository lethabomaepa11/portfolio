import { json } from '@sveltejs/kit';
import {
	clearEditorSession,
	createEditorSession,
	hasEditorSession
} from '$lib/server/editor-auth.js';
import { rateLimit } from '$lib/rateLimiter.js';

export const GET = async ({ cookies, locals: { supabase } }) => {
	const authenticated = await hasEditorSession({ supabase, cookies });
	return json({ success: authenticated }, { status: authenticated ? 200 : 401 });
};

export const POST = async ({ request, cookies, getClientAddress, locals: { supabase } }) => {
	if (!rateLimit(`editor-auth:${getClientAddress()}`, { requests: 5, windowMinutes: 15 })) {
		return json(
			{ success: false, error: 'Too many sign-in attempts. Please try again later.' },
			{ status: 429 }
		);
	}

	let key;
	try {
		({ key } = await request.json());
	} catch {
		return json({ success: false, error: 'Invalid request.' }, { status: 400 });
	}
	const success = await createEditorSession({ supabase, cookies, key });
	return json({ success }, { status: success ? 200 : 401 });
};

export const DELETE = async ({ cookies }) => {
	clearEditorSession(cookies);
	return json({ success: true });
};
