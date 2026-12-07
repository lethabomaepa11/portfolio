import { json } from '@sveltejs/kit';
import { projectFieldsFromForm, saveProject } from '$lib/server/project-fields.js';

import { projectImage } from '$lib/server/project-image.js';

export const POST = async ({ request, locals: { supabase } }) => {
	const formData = await request.formData();
	const project = Object.fromEntries(formData.entries());
	const fields = projectFieldsFromForm(project);
	const { title, description } = fields;
	if (!title || !description) {
		return json({ success: false, error: 'Title and description are required.' }, { status: 400 });
	}

	let image = '';
	if (project.image instanceof File && project.image.size > 0) {
		const { path: filePath, contentType } = await projectImage(project.image);
		const { error: uploadError } = await supabase.storage
			.from('files')
			.upload(filePath, project.image, { contentType, cacheControl: '3600', upsert: false });
		if (uploadError) {
			return json({ success: false, error: 'Could not store the project image.' }, { status: 500 });
		}
		image = supabase.storage.from('files').getPublicUrl(filePath).data.publicUrl;
	}

	const slug = title
		.toLowerCase()
		.replace(/\s+/g, '-')
		.replace(/[^\w-]+/g, '')
		.replace(/-+/g, '-')
		.replace(/^-|-$/g, '');

	const {data,error}=await saveProject(supabase,{...fields,slug,image});

	if (error) {
		return json({ success: false, error: 'Could not save the project.' }, { status: 500 });
	}
	return json({ success: true, data }, { status: 201 });
};
