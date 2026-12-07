import { careerHighlights, professionalCaseStudy } from './portfolio-content.js';

const tables = {
	work: 'portfolio_work_entries',
	experience: 'portfolio_experience_entries'
};
export const isPortfolioEntryKind = (kind) =>
	typeof kind === 'string' && Object.hasOwn(tables, kind);
export const isPortfolioEntryId = (id) =>
	typeof id === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) && id.length <= 64;
const missingTable = (error) => error?.code === '42P01' || error?.code === 'PGRST205';

const field = (value, label, max, required = false) => {
	const text = typeof value === 'string' ? value.trim() : '';
	if (required && !text) throw new Error(label + ' is required.');
	if (text.length > max) throw new Error(label + ' must be ' + max + ' characters or fewer.');
	return text;
};
const list = (value, label, max, convert) => {
	if (value === undefined) return [];
	if (!Array.isArray(value) || value.length > max)
		throw new Error(label + ' can contain up to ' + max + ' items.');
	return value.map(convert);
};

export function normalizePortfolioEntry(kind, input) {
	if (!isPortfolioEntryKind(kind) || !input || typeof input !== 'object' || Array.isArray(input)) {
		throw new Error('Invalid portfolio entry.');
	}
	const result = {
		title: field(input.title, 'Title', 120, true),
		organization: field(input.organization, 'Organization', 120),
		dates: field(input.dates, 'Dates', 90),
		sortOrder: Number(input.sortOrder ?? 100)
	};
	if (!Number.isInteger(result.sortOrder) || result.sortOrder < 0 || result.sortOrder > 9999) {
		throw new Error('Sort order must be a whole number from 0 to 9999.');
	}

	if (kind === 'work') {
		return {
			...result,
			role: field(input.role, 'Role', 120),
			summary: field(input.summary, 'Summary', 900),
			contributions: list(input.contributions, 'Contributions', 12, (item) => ({
				title: field(item?.title, 'Contribution title', 120, true),
				detail: field(item?.detail, 'Contribution detail', 2000, true)
			}))
		};
	}

	return {
		...result,
		category: field(input.category, 'Category', 80) || 'Experience',
		description: field(input.description, 'Description', 1800),
		proof: field(input.proof, 'Supporting detail', 800),
		links: list(input.links, 'Links', 8, (item) => {
			const label = field(item?.label, 'Link label', 80, true);
			const url = field(item?.url, 'Link URL', 450, true);
			let parsed;
			try {
				parsed = new URL(url);
			} catch {
				throw new Error('Use HTTPS URLs for links.');
			}
			if (parsed.protocol !== 'https:' || parsed.username || parsed.password)
				throw new Error('Use HTTPS URLs for links.');
			return { label, url: parsed.href };
		})
	};
}

const defaultRows = {
	work: [{ id: professionalCaseStudy.slug, published: { ...professionalCaseStudy, sortOrder: 0 } }],
	experience: careerHighlights.map(({ id, ...entry }, index) => ({
		id,
		published: { ...entry, sortOrder: index * 10 }
	}))
};

// Old seeded public snapshots are not allowed to reintroduce retired work details.
function reviewedPublicCopy(kind, id, published) {
	const replacement = defaultRows[kind].find((row) => row.id === id)?.published;

	const original =
		/form designer|across forms|on[- ]site discovery|september 2026|agricultural operations/i;
	if (
		(kind === 'work' && id === 'boxfusion') ||
		(kind === 'experience' && ['graduate', 'shesha-contributions'].includes(id))
	) {
		const content = JSON.stringify(published);
		if (original.test(content) || /shesha-framework\/pull\/(5699|5730)/i.test(content)) {
			return replacement
				? { ...replacement, sortOrder: published.sortOrder ?? replacement.sortOrder }
				: null;
		}
	}
	return published;
}

export function publicPortfolioSnapshots(kind, rows) {
	return (rows ?? [])
		.flatMap(({ id, published }) => {
			if (!isPortfolioEntryId(id) || !published) return [];
			try {
				const copy = reviewedPublicCopy(kind, id, published);
				if (!copy) return [];
				const entry = normalizePortfolioEntry(kind, copy);
				return [{ ...entry, ...(kind === 'work' ? { slug: id } : { id }) }];
			} catch {
				return [];
			}
		})
		.sort((a, b) => a.sortOrder - b.sortOrder || (a.slug ?? a.id).localeCompare(b.slug ?? b.id));
}

export async function readPublicPortfolioEntries(supabase, kind) {
	if (!supabase) return publicPortfolioSnapshots(kind, defaultRows[kind]);
	const { data, error } = await supabase
		.from(tables[kind])
		.select('id,published')
		.not('published', 'is', null);
	if (missingTable(error)) return publicPortfolioSnapshots(kind, defaultRows[kind]);
	return error ? [] : publicPortfolioSnapshots(kind, data);
}

const privateFields = 'id,draft,published,updated_at';
export async function readEditorPortfolioEntries(supabase) {
	const result = await Promise.all(
		Object.entries(tables).map(async ([kind, table]) => {
			const { data, error } = await supabase.from(table).select(privateFields).order('id');
			return { kind, data, error };
		})
	);
	if (result.some(({ error }) => missingTable(error))) return { configured: false };
	if (result.some(({ error }) => error))
		return { status: 503, error: 'Could not load editor content.' };
	return {
		configured: true,
		entries: Object.fromEntries(result.map(({ kind, data }) => [kind, data ?? []]))
	};
}

export async function writeEditorPortfolioEntry(supabase, input) {
	const { kind, id, action, updatedAt } = input ?? {};
	if (
		!isPortfolioEntryKind(kind) ||
		!isPortfolioEntryId(id) ||
		!['create', 'save', 'publish', 'unpublish'].includes(action)
	) {
		return {
			status: 400,
			error: 'Invalid entry or action. Use a lowercase, hyphenated identifier.'
		};
	}
	let changes;
	if (action === 'create' || action === 'save') {
		try {
			changes = { draft: normalizePortfolioEntry(kind, input.draft) };
		} catch (error) {
			return { status: 400, error: error.message };
		}
	}
	const table = tables[kind];
	const result = async (query) => {
		const { data, error } = await query.select(privateFields).maybeSingle();
		if (missingTable(error))
			return { status: 409, error: 'The portfolio content migration must be applied first.' };
		if (error?.code === '23505' || (!error && !data))
			return {
				status: 409,
				error: 'The entry already exists or changed elsewhere. Reload the records and try again.'
			};
		if (error) return { status: 503, error: 'Could not save the entry.' };
		return { status: action === 'create' ? 201 : 200, entry: data };
	};
	if (action === 'create') {
		return result(supabase.from(table).insert({ id, ...changes }));
	}
	if (typeof updatedAt !== 'string' || !Number.isFinite(Date.parse(updatedAt))) {
		return { status: 400, error: 'Reload the entry before editing it.' };
	}
	if (action === 'publish') {
		const { data, error } = await supabase
			.from(table)
			.select('draft')
			.eq('id', id)
			.eq('updated_at', updatedAt)
			.maybeSingle();
		if (error || !data)
			return { status: 409, error: 'Could not find the current saved draft. Reload the entry.' };
		try {
			const published = normalizePortfolioEntry(kind, data.draft);
			if (kind === 'work' && !published.summary)
				throw new Error('Add a summary to the draft before publishing.');
			if (kind === 'experience' && !published.description)
				throw new Error('Add a description to the draft before publishing.');
			changes = { published };
		} catch (error) {
			return { status: 400, error: error.message };
		}
	} else if (action === 'unpublish') {
		changes = { published: null };
	}
	return result(supabase.from(table).update(changes).eq('id', id).eq('updated_at', updatedAt));
}
