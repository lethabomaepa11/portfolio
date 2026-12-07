import { error } from '@sveltejs/kit';
import { fetchPublicPortfolio } from '$lib/api/portfolio-client.ts';
import { hasEditorSession } from '$lib/server/editor-auth.js';
import { isCanvasChannel } from '$lib/portfolio-canvas.js';
import { pageKey } from '$lib/portfolio-builder.js';

export const load = async ({ fetch, url, locals, cookies, setHeaders }) => {
	let canvasChannel;
	if (url.searchParams.get('studioCanvas') === '1') {
		setHeaders({
			'cache-control': 'private, no-store',
			'x-frame-options': 'SAMEORIGIN',
			'x-robots-tag': 'noindex, nofollow',
			'referrer-policy': 'same-origin'
		});
		const channel = url.searchParams.get('channel');
		if (!isCanvasChannel(channel) || !(pageKey(url.pathname) || url.pathname === '/editor')) error(404, 'Canvas page not found.');
		if (!locals.supabase || !(await hasEditorSession({ supabase: locals.supabase, cookies }))) {
			error(401, 'Sign in to open the portfolio canvas.');
		}
		canvasChannel = channel;
	}
	if (canvasChannel) return { data: await fetchPublicPortfolio(fetch), canvasChannel };
	const response = await fetch('/api/portfolio');
	const data = await response.json();
	return { data, canvasChannel };
};
