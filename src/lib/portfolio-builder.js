// Persist stable keys and plain settings, never component names, HTML or code.
export const sectionRegistry = {
	intro: { label: 'Introduction & featured project', native: true, required: true },
	work: { label: 'Professional work', native: true, required: true },
	projects: { label: 'More projects', native: true },
	experience: { label: 'Experience', native: true, required: true },
	exploring: { label: 'Currently exploring', fields: ['heading'], topics: true },
	about: { label: 'About me', native: true, required: true },
	contact: { label: 'Contact', native: true, required: true },
	text: { label: 'Text section', fields: ['heading', 'body'] }
};
export const pageRegistry = {
	home: 'Home',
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
export function pageKey(path) {
	if (path === '/') return 'home';
	const parts = path.split('/').filter(Boolean);
	if (
		parts.length === 1 &&
		Object.hasOwn(pageRegistry, parts[0]) &&
		!['home', 'project-detail', 'work-detail', 'blog-detail'].includes(parts[0])
	)
		return parts[0];
	const templates = { projects: 'project-detail', work: 'work-detail', blog: 'blog-detail' };
	if (parts.length === 2 && Object.hasOwn(templates, parts[0])) return templates[parts[0]];
}
export const defaultPalette = { light: '#075fc3', dark: '#80bbff' };
const homeKeys = ['intro', 'experience', 'work', 'projects', 'exploring', 'about', 'contact'];
export const newSection = (type, id) => ({
	id,
	type,
	...(sectionRegistry[type].fields
		? { heading: type === 'exploring' ? 'Currently exploring' : 'New section' }
		: {}),
	...(sectionRegistry[type].fields?.includes('body') ? { body: '' } : {})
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
				ids.has(block.id)
			)
				throw new Error('Use only registered sections with distinct IDs.');
			ids.add(block.id);
			const config = sectionRegistry[block.type];
			if (config.native && (page !== 'home' || native.has(block.type)))
				throw new Error('Built-in home sections can only be used once on Home.');
			if (config.native) native.add(block.type);
			return {
				id: block.id,
				type: block.type,
				...(config.fields?.includes('heading')
					? { heading: clean(block.heading, 100, publish) }
					: {}),
				...(config.fields?.includes('body') ? { body: clean(block.body, 4000, false) } : {})
			};
		});
	}
	if (
		!pages.home ||
		homeKeys.some(
			(type) => sectionRegistry[type].required && !pages.home.some((block) => block.type === type)
		)
	)
		throw new Error('Keep the homepage sections used by the navigation.');
	return { palette, topics, pages };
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
