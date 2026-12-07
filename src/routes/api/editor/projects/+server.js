import { readProject } from '$lib/server/project-fields.js';
import { publicProjects } from '$lib/server/recent-projects.js';
import { json, error } from '@sveltejs/kit';
import { hasEditorSession } from '$lib/server/editor-auth.js';
export async function GET({ locals: { supabase }, cookies }) {
	if (!supabase || !(await hasEditorSession({ supabase, cookies })))
		error(401, 'Editor authentication required');
	const result = await supabase
		.from('projects')
		.select('*')
		.order('created_at', { ascending: false });
	if (result.error) error(503, 'Unable to load projects');
	const [info, skills] = await Promise.all([
		supabase.from('info').select('*').eq('id', 1).maybeSingle(),
		supabase.from('skills').select('*')
	]);
	if (info.error || skills.error) error(503, 'Unable to load editor records');
	const projects = result.data.map(readProject);
	return json(
		{
			projects,
			publicProjectIds: publicProjects(projects).map(({ id }) => id),
			info: info.data,
			skills: skills.data
		},
		{ headers: { 'cache-control': 'private, no-store' } }
	);
}
