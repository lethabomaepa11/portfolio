import { json } from '@sveltejs/kit';
import { projectFieldsFromForm, saveProject } from '$lib/server/project-fields.js';

import { projectImage } from '$lib/server/project-image.js';

export const POST = async ({ request, locals: { supabase } }) => {
	const formData = await request.formData();
	const project = Object.fromEntries(formData.entries());
	const updateFields = projectFieldsFromForm(project);
	const { title, description } = updateFields;
	if (!project.id || !title || !description) {
		return json(
			{ success: false, error: 'Project, title, and description are required.' },
			{ status: 400 }
		);
	}

	if (project.image instanceof File && project.image.size > 0) {
		const { path: filePath, contentType } = await projectImage(project.image);
		const { error: uploadError } = await supabase.storage
			.from('files')
			.upload(filePath, project.image, {
				contentType,
				cacheControl: '3600',
				upsert: false
			});

		if (uploadError) {
			return json({ success: false, error: 'Could not store the project image.' }, { status: 500 });
		}
		updateFields.image = supabase.storage.from('files').getPublicUrl(filePath).data.publicUrl;
	}

	const {data,error}=await saveProject(supabase,updateFields,project.id);

	if (error) {
		return json({ success: false, error: 'Could not save the project.' }, { status: 500 });
	}

	return json({ success: true, data });
};
