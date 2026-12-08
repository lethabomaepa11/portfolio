import { normalizeHiringPrompt } from './hiring-prompt.js';
import { isWorkspacePart, normalizeParts } from './part-styles.js';
// Persist stable keys and plain settings, never component names, HTML or code.
export const sectionRegistry = {
	'page-content': { label: 'Existing page content', native: true, required: true, template: true },
	'route-section': { label: 'Native page section', native: true, required: true, template: true },
	intro: { label: 'Introduction & featured project', native: true, required: true },
	work: { label: 'Professional work', native: true, required: true },
	projects: { label: 'More projects', native: true },
	experience: { label: 'Experience', native: true, required: true },
	exploring: { label: 'Currently exploring', fields: ['heading'], topics: true },
	about: { label: 'About me', native: true, required: true },
	contact: { label: 'Contact', native: true, required: true },
	text: { label: 'Text section', fields: ['heading', 'body'], source: 'Text or a profile field' },
	group: { label: 'Layout group', fields: ['heading'], source: 'Stack or columns' },
	action: { label: 'Button', fields: ['heading', 'action'], source: 'Page or link' },
	'project-list': {
		label: 'Project cards',
		fields: ['heading'],
		limit: true,
		source: 'Published projects'
	},
	'work-list': {
		label: 'Work case studies',
		fields: ['heading'],
		limit: true,
		source: 'Published work case studies'
	}
};
export const workspaceViews = {
	home: 'Profile and CV',
	content: 'Work case studies',
	'content-timeline': 'Experience timeline',
	projects: 'Projects',
	blog: 'Blog posts',
	contact: 'Contact details'
};
export const workspaceFormViews = {
	'project-form': { label: 'Project form', path: '/editor/project' },
	'blog-form': { label: 'Blog post form', path: '/editor/blog' }
};
export const isWorkspaceFormPath = (path) =>
	Object.values(workspaceFormViews).some((view) => view.path === path);
export const pageRegistry = {
	home: 'Home',
	'home-profile': 'Home · profile view',
	about: 'About',
	skills: 'Skills',
	experience: 'Experience',
	contact: 'Contact',
	services: 'How I work',
	projects: 'Projects index',
	'project-detail': 'Project detail template',
	'work-detail': 'Work detail template',
	blog: 'Blog index',
	'blog-detail': 'Blog post template'
};
export const routeLayers = {
	about: {
		title: 'Profile introduction',
		parts: { education: 'Education', career: 'Career story', links: 'Background links' }
	},
	skills: { title: 'Skills introduction', parts: { capabilities: 'Skill groups' } },
	services: {
		title: 'Engineering practice introduction',
		parts: { practices: 'Engineering practices' }
	},
	contact: {
		title: 'Contact introduction',
		parts: { 'contact-details': 'Contact options and form' }
	},
	experience: { title: 'Journey introduction', parts: { timeline: 'Interactive timeline' } },
	projects: {
		title: 'Projects heading',
		parts: { filters: 'Project filters', results: 'Project results' }
	},
	blog: { title: 'Writing introduction', parts: { 'posts-list': 'Published posts' } },
	'work-detail': {
		title: 'Work overview',
		parts: { contributions: 'Contributions', links: 'Related links' }
	},
	'project-detail': { title: 'Project case study', parts: { links: 'Case study navigation' } },
	'blog-detail': {
		title: 'Post header',
		parts: { article: 'Article body', 'comment-panel': 'Comments' }
	}
};
export function sectionLabel(block, page) {
	if (block?.type === 'route-section') return routeLayers[page]?.parts[block.id] ?? 'Page section';
	if (block?.type === 'page-content')
		return routeLayers[page]?.title ?? sectionRegistry['page-content'].label;
	return block?.heading || sectionRegistry[block?.type]?.label || 'Section';
}
export const isHomeLayout = (page) => page === 'home' || page === 'home-profile';

export function pageKey(path) {
	if (path === '/') return 'home';
	const parts = path.split('/').filter(Boolean);
	if (
		parts.length === 1 &&
		Object.hasOwn(pageRegistry, parts[0]) &&
		!isHomeLayout(parts[0]) &&
		!['project-detail', 'work-detail', 'blog-detail'].includes(parts[0])
	)
		return parts[0];
	const templates = { projects: 'project-detail', work: 'work-detail', blog: 'blog-detail' };
	if (parts.length === 2 && Object.hasOwn(templates, parts[0])) return templates[parts[0]];
}
export const textBindings = {
	manual: { label: 'Write text', description: 'Only in this section', field: null },
	'profile-headline': {
		label: 'Profile headline',
		description: 'Portfolio API · info.headline',
		field: 'headline'
	},
	'profile-intro': {
		label: 'Profile introduction',
		description: 'Portfolio API · info.intro',
		field: 'intro'
	},
	'profile-about': {
		label: 'Profile About',
		description: 'Portfolio API · info.about',
		field: 'about'
	},
	'profile-growth': {
		label: 'Career reflection',
		description: 'Portfolio API · info.growth',
		field: 'growth'
	}
};

export function sectionBody(block, data) {
	const binding = Object.hasOwn(textBindings, block.binding)
		? textBindings[block.binding]
		: textBindings.manual;
	return binding.field ? (data?.info?.[binding.field] ?? '') : (block.body ?? '');
}
export function sectionItems(block, data) {
	const source =
		block.type === 'project-list'
			? data?.caseStudies
			: block.type === 'work-list'
				? data?.workCaseStudies
				: null;
	return Array.isArray(source) ? source.slice(0, block.limit ?? 3) : [];
}

export const surfaceOptions = { none: 'Default', muted: 'Muted background', bordered: 'Bordered' };
export const spacingOptions = { none: 'Default', small: '16 px', large: '48 px' };

export function sectionsFor(design, page) {
	const blocks =
		design?.pages?.[page] ?? (page === 'home-profile' ? design?.pages?.home : null) ?? [];
	if (isHomeLayout(page) || !Object.hasOwn(pageRegistry, page)) return blocks;
	const withContent = blocks.some((block) => block.type === 'page-content')
		? blocks
		: [{ id: 'page-content', type: 'page-content' }, ...blocks];
	const missing = Object.keys(routeLayers[page]?.parts ?? {})
		.filter((id) => !blocks.some((block) => block.type === 'route-section' && block.id === id))
		.map((id) => ({ id, type: 'route-section' }));
	return missing.length
		? withContent.flatMap((block) =>
				block.type === 'page-content' ? [block, ...missing] : [block]
			)
		: withContent;
}

export const defaultPalette = { light: '#075fc3', dark: '#80bbff' };
export const groupLayouts = { stack: 'Stack', columns: 'Two columns' };
export const canGroup = (type) => ['text', 'action', 'project-list', 'work-list'].includes(type);
export function sectionChildren(blocks, parent = '') {
	return blocks.filter((block) => (block.parent ?? '') === parent);
}
export function layerOrder(blocks) {
	return sectionChildren(blocks).flatMap((block) => [block, ...sectionChildren(blocks, block.id)]);
}
export function placeSection(blocks, from, to, inside = false) {
	const source = blocks.find((block) => block.id === from);
	const target = blocks.find((block) => block.id === to);
	if (!source || !target || source === target) return blocks;
	const intoGroup = inside && target.type === 'group';
	const parent = intoGroup ? target.id : target.parent;
	if (parent && !canGroup(source.type)) return blocks;
	const { parent: previous, ...root } = source;
	const moved = parent ? { ...root, parent } : root;
	if (intoGroup) {
		const siblings = sectionChildren(blocks, parent);
		if (source.parent === parent && siblings.at(-1) === source) return blocks;
		const next = blocks.filter((block) => block !== source);
		const anchor = siblings.findLast((block) => block !== source) ?? target;
		next.splice(next.indexOf(anchor) + 1, 0, moved);
		return next;
	}
	const next = moveSection(blocks, blocks.indexOf(source), blocks.indexOf(target));
	return next.map((block) => block === source ? moved : block);
}
export const actionVariants = { primary: 'Filled', outline: 'Outline', link: 'Text link' };
export function validDestination(value) {
	if (typeof value !== 'string' || value.length > 512 || /[\s\\\u0000-\u001f\u007f]/.test(value))
		return false;
	if (/^\/(?!\/)/.test(value)) return !/^\/%(?:2f|5c)/i.test(value);
	if (value.startsWith('#')) return /^#[\w-]+$/.test(value);
	if (!value.startsWith('https://')) return false;
	try {
		const url = new URL(value);
		return Boolean(url.hostname && !url.username && !url.password);
	} catch {
		return false;
	}
}
const homeKeys = ['intro', 'experience', 'work', 'projects', 'exploring', 'about', 'contact'];
export const newSection = (type, id) => ({
	id,
	type,
	...(sectionRegistry[type].fields
		? { heading: type === 'text' ? 'New section' : sectionRegistry[type].label }
		: {}),
	...(sectionRegistry[type].fields?.includes('body') ? { body: '', binding: 'manual' } : {}),
	...(sectionRegistry[type].limit ? { limit: 3 } : {}),
	...(type === 'group' ? { layout: 'stack' } : {}),
	...(type === 'action' ? { heading: 'Get in touch', destination: '/contact', variant: 'primary' } : {})
});
export function defaultDesign(topics = []) {
	return {
		palette: { ...defaultPalette },
		topics: topics.map((topic) => ({ ...topic })),
		pages: { home: homeKeys.map((type) => newSection(type, type)) }
	};
}

const clean = (value, max, required = true) => {
	if (typeof value !== 'string' || value.trim().length > max || (required && !value.trim()))
		throw new Error('Check for blank headings or text that is too long.');
	return value.trim();
};
function luminance(hex) {
	const values = hex
		.slice(1)
		.match(/../g)
		.map((part) => {
			const value = parseInt(part, 16) / 255;
			return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
		});
	return 0.2126 * values[0] + 0.7152 * values[1] + 0.0722 * values[2];
}
const contrast = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
export function normalizeDesign(input, { publish = false } = {}) {
	if (!input || typeof input !== 'object' || Array.isArray(input))
		throw new Error('Invalid design.');
	const palette = { light: input.palette?.light, dark: input.palette?.dark };
	if (
		Object.values(palette).some(
			(color) => typeof color !== 'string' || !/^#[0-9a-f]{6}$/i.test(color)
		)
	)
		throw new Error('Choose valid accent colors.');
	if (
		publish &&
		(contrast(luminance(palette.light), luminance('#f8fafc')) < 4.5 ||
			contrast(luminance(palette.dark), luminance('#141c2a')) < 4.5)
	)
		throw new Error(
			'Choose a darker light-mode accent or a lighter dark-mode accent for readable text.'
		);

	if (!Array.isArray(input.topics) || input.topics.length > 12)
		throw new Error('Currently exploring can have up to 12 topics.');
	const topics = input.topics.map((topic) => ({
		title: clean(topic?.title, 100, publish),
		detail: clean(topic?.detail, 1200, publish)
	}));
	if (!input.pages || typeof input.pages !== 'object' || Array.isArray(input.pages))
		throw new Error('Invalid page layouts.');
	const pages = {};
	for (const [page, blocks] of Object.entries(input.pages)) {
		if (!Object.hasOwn(pageRegistry, page) || !Array.isArray(blocks) || blocks.length > 20)
			throw new Error('Invalid page or too many sections.');
		const ids = new Set();
		const native = new Set();
		pages[page] = blocks.map((block) => {
			if (
				!block ||
				!Object.hasOwn(sectionRegistry, block.type) ||
				typeof block.id !== 'string' ||
				!/^[a-zA-Z0-9-]{1,64}$/.test(block.id) ||
				ids.has(block.id) ||
				(block.id === 'page-content') !== (block.type === 'page-content') ||
				(block.type === 'route-section' &&
					!Object.hasOwn(routeLayers[page]?.parts ?? {}, block.id)) ||
				(block.type !== 'route-section' && Object.hasOwn(routeLayers[page]?.parts ?? {}, block.id))
			)
				throw new Error('Use only registered sections with distinct IDs.');
			ids.add(block.id);
			const config = sectionRegistry[block.type];
			if (block.parent !== undefined &&
				(!canGroup(block.type) || typeof block.parent !== 'string' ||
				!blocks.some((candidate) => candidate?.id === block.parent && candidate.type === 'group')))
				throw new Error('Place only supported components inside a group on this page.');
			if (block.type === 'group' && !Object.hasOwn(groupLayouts, block.layout ?? 'stack'))
				throw new Error('Choose a supported group layout.');
			if (
				config.native &&
				(native.has(block.type === 'route-section' ? block.id : block.type) ||
					(config.template ? isHomeLayout(page) : !isHomeLayout(page)))
			)
				throw new Error('A built-in layer can only appear once and only on its original page.');
			if (
				(block.surface !== undefined && !Object.hasOwn(surfaceOptions, block.surface)) ||
				(block.spacing !== undefined && !Object.hasOwn(spacingOptions, block.spacing))
			)
				throw new Error('Choose an available section appearance.');
			if (config.native) native.add(block.type === 'route-section' ? block.id : block.type);
			const binding = block.binding ?? 'manual';
			const limit = block.limit ?? 3;
			if (config.fields?.includes('body') && !Object.hasOwn(textBindings, binding))
				throw new Error('Choose an approved profile field or manual text.');
			if (config.limit && (!Number.isInteger(limit) || limit < 1 || limit > 6))
				throw new Error('Choose between one and six cards.');
			if (
				block.type === 'action' &&
				(!validDestination(block.destination) || !Object.hasOwn(actionVariants, block.variant))
			)
				throw new Error('Buttons need a valid page path, section anchor, or HTTPS link.');
			return {
				id: block.id,
				type: block.type,
				...(config.required && block.hidden === true ? { hidden: true } : {}),
				...(block.parent ? { parent: block.parent } : {}),
				...(block.type === 'group' ? { layout: block.layout ?? 'stack' } : {}),
				...(block.surface && block.surface !== 'none' ? { surface: block.surface } : {}),
				...(block.spacing && block.spacing !== 'none' ? { spacing: block.spacing } : {}),
				...(config.fields?.includes('heading')
					? { heading: clean(block.heading, 100, publish) }
					: {}),
				...(config.fields?.includes('body')
					? { body: clean(block.body ?? '', 4000, false), binding }
					: {}),
				...(config.limit ? { limit } : {}),
				...(block.type === 'action' ? { destination: block.destination, variant: block.variant } : {})
			};
		});
		if (!isHomeLayout(page)) {
			pages[page] = sectionsFor({ pages }, page);
			if (pages[page].length > 20) throw new Error('This page has too many sections.');
		}
	}
	const keepsAnchors = (blocks) =>
		blocks &&
		homeKeys.every(
			(type) => !sectionRegistry[type].required || blocks.some((block) => block.type === type)
		);
	if (!keepsAnchors(pages.home) || (pages['home-profile'] && !keepsAnchors(pages['home-profile'])))
		throw new Error('Keep the sections used by navigation on each home layout.');
	const parts = normalizeParts(input.parts);
	const hiringPrompt = normalizeHiringPrompt(input.hiringPrompt);
 return { palette, topics, pages, ...(hiringPrompt ? { hiringPrompt } : {}), ...(Object.keys(parts).length ? { parts } : {}) };
}
export function publicLayout(design) {
	if (!design?.parts) return design;
	const parts = Object.fromEntries(Object.entries(design.parts).filter(([id]) => !isWorkspacePart(id)));
	const { parts: ignored, ...layout } = design;
	return Object.keys(parts).length ? { ...layout, parts } : layout;
}

const portableParts = {
	action: new Set(['builder-action-container', 'builder-action-link']),
	text: new Set(['reusablesection-reusable-section', 'reusablesection-h2', 'reusablesection-p-3']),
	group: new Set(['builder-group', 'builder-group-title', 'builder-group-grid', 'builder-group-empty'])
};
function pageInstanceParts(parts, sections, excludedIds = new Set()) {
	const types = new Map(sections.map(({ id, type }) => [id, type]));
	return Object.fromEntries(Object.entries(parts ?? {}).filter(([key]) => {
		const [part, id, extra] = key.split('@');
		const type = types.get(id);
		return id && extra === undefined && !excludedIds.has(id) &&
			Object.hasOwn(portableParts, type) && portableParts[type].has(part);
	}));
}


function otherPageBlockIds(design, page) {
	return new Set(Object.keys(pageRegistry).filter((key) => key !== page)
		.flatMap((key) => sectionsFor(design, key).map(({ id }) => id)));
}

export function pageSnapshot(design, page, rows) {
	const ids = new Set(rows.map((row) => row.id));
	const parts = Object.fromEntries(Object.entries(design.parts ?? {}).filter(([key]) =>
		ids.has(key.split('@')[0]) && isWorkspacePart(key) === (page === 'workspace')
	));
	const sections = page === 'workspace' ? [] : sectionsFor(design, page);
	const instanceParts = pageInstanceParts(design.parts, sections, otherPageBlockIds(design, page));
	return {
		version: 1, page,
		sections,
		parts,
		...(Object.keys(instanceParts).length ? { instanceParts } : {}),
		...(page === 'workspace' ? {} : { palette: design.palette }),
		...(sectionsFor(design, page).some((block) => block.type === 'exploring') ? { topics: design.topics } : {})
	};
}

export function importPageLayout(design, page, snapshot) {
	if (
		!Object.hasOwn(pageRegistry, page) ||
		!snapshot ||
		snapshot.version !== 1 ||
		snapshot.page !== page ||
		!Array.isArray(snapshot.sections)
	)
		throw new Error('Choose a version 1 JSON export for the page selected in the designer.');
	// Older files contain only an informational parts listing. Do not restore it.
	const next = normalizeDesign({ ...design, pages: { ...design.pages, [page]: snapshot.sections } });
	if (snapshot.instanceParts === undefined) return next;
	if (!snapshot.instanceParts || typeof snapshot.instanceParts !== 'object' || Array.isArray(snapshot.instanceParts))
		throw new Error('Invalid page instance styles.');
	const outside = otherPageBlockIds(design, page);
	const scoped = pageInstanceParts(snapshot.instanceParts, next.pages[page], outside);
	if (Object.keys(scoped).length !== Object.keys(snapshot.instanceParts).length)
		throw new Error('Page JSON can only restore styles for its own supported blocks.');
	if (!Object.keys(scoped).length) return next;
	return { ...next, parts: { ...next.parts, ...normalizeParts(scoped) } };
}

export function moveSection(items, from, to) {
	if (
		from === to ||
		[from, to].some((index) => !Number.isInteger(index) || index < 0 || index >= items.length)
	)
		return items;
	const result = [...items];
	result.splice(to, 0, result.splice(from, 1)[0]);
	return result;
}
