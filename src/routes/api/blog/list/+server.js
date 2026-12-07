import {hasEditorSession} from '$lib/server/editor-auth.js';
import { json } from '@sveltejs/kit';

export const GET = async ({ locals: { supabase },cookies }) => {
 if(!supabase || !await hasEditorSession({supabase,cookies}))return json({success:false},{status:401});
	const { data: posts, error } = await supabase
		.from('blog_posts')
		.select('*')
		.order('created_at', { ascending: false });
	if (error) throw new Error(error.message);
	return json({ posts: posts ?? [] },{headers:{'cache-control':'private, no-store'}});
};
