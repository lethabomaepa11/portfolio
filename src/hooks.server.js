import { createServerClient } from '@supabase/ssr';
import { json } from '@sveltejs/kit';
import { sequence } from '@sveltejs/kit/hooks';
import { hasEditorSession } from '$lib/server/editor-auth.js';

import { env } from '$env/dynamic/public';
import { env as privateEnv } from '$env/dynamic/private';

const supabase = async ({ event, resolve }) => {
	const isConfigured = Boolean(env.PUBLIC_SUPABASE_URL && env.PUBLIC_SUPABASE_ANON_KEY);

	if (!isConfigured) {
		event.locals.supabase = null;
		event.locals.safeGetSession = async () => ({ session: null, user: null });
		return resolve(event);
	}

	/**
	 * Creates a Supabase client specific to this server request.
	 *
	 * The Supabase client gets the Auth token from the request cookies.
	 */
	event.locals.supabase = createServerClient(
		env.PUBLIC_SUPABASE_URL,
		privateEnv.SUPABASE_SERVICE_ROLE_KEY || env.PUBLIC_SUPABASE_ANON_KEY,
		{
			cookies: {
				getAll: () => event.cookies.getAll(),
				/**
				 * SvelteKit's cookies API requires `path` to be explicitly set in
				 * the cookie options. Setting `path` to `/` replicates previous/
				 * standard behavior.
				 */
				setAll: (cookiesToSet) => {
					cookiesToSet.forEach(({ name, value, options }) => {
						event.cookies.set(name, value, { ...options, path: '/' });
					});
				}
			}
		}
	);

	/**
	 * Unlike `supabase.auth.getSession()`, which returns the session _without_
	 * validating the JWT, this function also calls `getUser()` to validate the
	 * JWT before returning the session.
	 */
	event.locals.safeGetSession = async () => {
		const {
			data: { session }
		} = await event.locals.supabase.auth.getSession();
		if (!session) {
			return { session: null, user: null };
		}

		const {
			data: { user },
			error
		} = await event.locals.supabase.auth.getUser();
		if (error) {
			// JWT validation has failed
			return { session: null, user: null };
		}

		return { session, user };
	};

	return resolve(event, {
		filterSerializedResponseHeaders(name) {
			/**
			 * Supabase libraries use the `content-range` and `x-supabase-api-version`
			 * headers, so we need to tell SvelteKit to pass it through.
			 */
			return name === 'content-range' || name === 'x-supabase-api-version';
		}
	});
};

const authGuard = async ({ event, resolve }) => {
	const { session, user } = await event.locals.safeGetSession();
	event.locals.session = session;
	event.locals.user = user;

	return resolve(event);
};

const protectedEditorApiRoutes = new Set([
	'/api/info/update',
	'/api/contact/update',
	'/api/skills/create',
	'/api/skills/delete',
	'/api/projects/create',
	'/api/projects/edit',
	'/api/projects/delete',
	'/api/blog/create',
	'/api/blog/edit',
	'/api/blog/delete'
]);

const editorApiGuard = async ({ event, resolve }) => {
	if (
		event.request.method !== 'GET' &&
		protectedEditorApiRoutes.has(event.route.id ?? event.url.pathname.replace(/\/+$/, '')) &&
		(!event.locals.supabase ||
			!(await hasEditorSession({ supabase: event.locals.supabase, cookies: event.cookies })))
	) {
		return json({ success: false, error: 'Editor authentication required.' }, { status: 401 });
	}

	return resolve(event);
};

export const handle = sequence(supabase, authGuard, editorApiGuard);

//for server db queries
