const text = (value) => String(value ?? '').trim();

const list = (value, separator = /\r?\n/) =>
	text(value)
		.split(separator)
		.map((item) => item.trim())
		.filter(Boolean);

export const projectFieldsFromForm = (project) => {
	const description = text(project.description);
	return {
		title: text(project.title),
		description,
		githubUrl: text(project.githubUrl),
		demoUrl: text(project.demoUrl),
		technologies: list(project.technologies, ','),
		case_study: text(project.case_study),
		project_type: text(project.project_type) || 'Personal project',
		status: text(project.status) || 'Project',
		summary: text(project.summary) || description,
		problem: text(project.problem),
		solution: text(project.solution),
		contributions: list(project.contributions),
		decisions: list(project.decisions),
		features: list(project.features),
		sort_order: Number.isFinite(Number(project.sort_order)) ? Number(project.sort_order) : 100,
		featured: project.featured !== 'false',
		confidential: project.confidential === 'true',
		visibility_note: text(project.visibility_note)
	};
};

// Keep structured fields editable on databases predating the case study migration.
const marker='portfolio-record-v1:';
export function legacyRecord(fields){
 const {title,description,githubUrl,demoUrl,technologies,image,slug,...meta}=fields;
 return {title,description,githubUrl,demoUrl,technologies,image,slug,case_study:marker+JSON.stringify(meta)};
}
export function readProject(row){
 if(!row.case_study?.startsWith?.(marker))return row;
 try{
 const data=JSON.parse(row.case_study.slice(marker.length));
 const out={...row};
 for(const key of ['case_study','project_type','status','summary','problem','solution','contributions','decisions','features','sort_order','featured','confidential','visibility_note']){
 if(Object.hasOwn(data,key))out[key]=data[key];
 }
 if(row.confidential || row.featured===false)out.confidential=true;
 return out;
 }catch{return {...row,confidential:true}}
}
export async function saveProject(supabase,fields,id){
 const save=record=>{
 const query=supabase.from('projects');
 return (id?query.update(record).eq('id',id):query.insert(record)).select().single();
 };
 const result=await save(fields);
 if(result.error?.code!=='PGRST204')return result;
 return save(legacyRecord(fields));
}
