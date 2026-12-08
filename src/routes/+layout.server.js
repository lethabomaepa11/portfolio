import { error } from '@sveltejs/kit';
import { fetchPublicPortfolio } from '$lib/api/portfolio-client.ts';
import { hasEditorSession } from '$lib/server/editor-auth.js';
import { isCanvasChannel } from '$lib/portfolio-canvas.js';
import { isWorkspaceFormPath, pageKey, workspaceViews } from '$lib/portfolio-builder.js';

export const load = async ({ fetch, url, locals, cookies, setHeaders }) => {
	let canvasChannel;
	let canvasWorkspaceView;
	if (url.searchParams.get('studioCanvas') === '1') {
		setHeaders({
			'cache-control': 'private, no-store',
			'x-frame-options': 'SAMEORIGIN',
			'x-robots-tag': 'noindex, nofollow',
			'referrer-policy': 'same-origin'
		});
		const channel = url.searchParams.get('channel');
		if (!isCanvasChannel(channel) || !(pageKey(url.pathname) || url.pathname === '/editor' || isWorkspaceFormPath(url.pathname))) error(404, 'Canvas page not found.');
		if (!locals.supabase || !(await hasEditorSession({ supabase: locals.supabase, cookies }))) {
			error(401, 'Sign in to open the portfolio canvas.');
		}
		canvasChannel = channel;
		if (url.pathname === '/editor') {
			canvasWorkspaceView = url.searchParams.get('workspaceView') ?? 'home';
			if (!Object.hasOwn(workspaceViews, canvasWorkspaceView)) error(404, 'Workspace view not found.');
		}
	}
	if (canvasChannel) return { data: await fetchPublicPortfolio(fetch), canvasChannel, canvasWorkspaceView };
	const response = await fetch('/api/portfolio');
	const data = await response.json();
	return { data, canvasChannel };
};
