import { randomUUID } from 'node:crypto';
import { defaultDesign, normalizeDesign, publicLayout } from '../portfolio-builder.js';

import { interests } from './portfolio-content.js';

const table = 'portfolio_design';
const fields = 'draft,published,revision';
const missing = (error) => ['42P01', 'PGRST205'].includes(error?.code);


export async function publicDesign(db) {
	if (!db) return defaultDesign(interests);
	const { data, error } = await db.from(table).select('published').eq('id', 1).maybeSingle();
	if (error || !data?.published) return defaultDesign(interests);
	try {
		return publicLayout(normalizeDesign(data.published, { publish: true }));
	} catch {
		return defaultDesign(interests);
	}
}

export async function editorDesign(db) {
	const { data, error } = await db.from(table).select(fields).eq('id', 1).maybeSingle();
	if (missing(error) || (!error && !data))
		return { configured: false, preview: defaultDesign(interests) };
	if (error) return { status: 503, error: 'Could not load your design.' };
	return {
		configured: true,
		entry: {
			...data,
			hasSavedDraft: Boolean(data.draft),
			draft: data.draft ?? defaultDesign(interests)
		}
	};
}

export async function saveDesign(db, input) {
	const { action, revision } = input ?? {};
	if (
		!['save', 'publish', 'restore'].includes(action) ||
		typeof revision !== 'string' ||
		!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(revision)
	)
		return { status: 400, error: 'Reload the designer and try again.' };

	const conflict = { status: 409, error: 'The design changed elsewhere. Reload and try again.' };
	const unavailable = { status: 503, error: 'Could not save your design.' };
	const changes = { revision: randomUUID() };
	if (action === 'save' || action === 'publish') {
		let candidate = input.draft;
		if (action === 'publish') {
			const { data, error } = await db
				.from(table)
				.select('draft')
				.eq('id', 1)
				.eq('revision', revision)
				.maybeSingle();
			if (error) return unavailable;
			if (!data?.draft) return conflict;
			candidate = data.draft;
		}
		try {
			changes[action === 'save' ? 'draft' : 'published'] = normalizeDesign(candidate, {
				publish: action === 'publish'
			});
			if (action === 'publish') changes.published = publicLayout(changes.published);
		} catch (error) {
			return { status: 400, error: error.message };
		}
	} else {
		changes.published = null;
	}
	const { data, error } = await db
		.from(table)
		.update(changes)
		.eq('id', 1)
		.eq('revision', revision)
		.select(fields)
		.maybeSingle();
	if (error) return unavailable;
	return data
		? {
				entry: {
					...data,
					hasSavedDraft: Boolean(data.draft),
					draft: data.draft ?? defaultDesign(interests)
				}
			}
		: conflict;
}
