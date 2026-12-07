import { randomUUID } from 'node:crypto';
import { profile } from './portfolio-content.js';

const table = 'portfolio_profile_copy';
const fields = 'draft,published,revision';
const missingTable = (error) => ['42P01', 'PGRST205'].includes(error?.code);

export function profileCopy(input, { publishing = false } = {}) {
	if (typeof input?.headline !== 'string' || typeof input?.about !== 'string') {
		throw new Error('Enter a valid headline and About text.');
	}
	const headline = input.headline.trim();
	const about = input.about.trim();
	if (headline.length > 160 || about.length > 4000) {
		throw new Error('Use up to 160 characters for the headline and 4,000 for About.');
	}
	if (publishing && (!headline || !about)) {
		throw new Error('Add both a headline and About text before publishing.');
	}
	return { headline, about };
}

export async function readPublicProfile(supabase) {
	if (!supabase) return profile;
	const { data, error } = await supabase.from(table).select('published').eq('id', 1).maybeSingle();
	if (error || !data?.published) return profile;
	try {
		return { ...profile, ...profileCopy(data.published, { publishing: true }) };
	} catch {
		return profile;
	}
}

export async function readEditorProfile(supabase) {
	const { data, error } = await supabase.from(table).select(fields).eq('id', 1).maybeSingle();
	if (missingTable(error) || (!error && !data)) return { configured: false };
	if (error) return { status: 503, error: 'Could not load profile copy.' };
	return {
		configured: true,
		entry: data,
		defaultCopy: { headline: profile.headline, about: profile.about }
	};
}

export async function writeEditorProfile(supabase, input) {
	const { action, revision } = input ?? {};
	if (
		!['save', 'publish', 'restore'].includes(action) ||
		typeof revision !== 'string' ||
		!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(revision)
	) {
		return { status: 400, error: 'Reload the profile before editing it.' };
	}

	const conflict = { status: 409, error: 'The profile changed elsewhere. Reload and try again.' };
	const setup = { status: 409, error: 'The profile copy migration must be applied first.' };
	const unavailable = { status: 503, error: 'Could not save profile copy.' };
	const changes = { revision: randomUUID() };
	try {
		if (action === 'save') {
			changes.draft = profileCopy(input.draft);
		} else if (action === 'publish') {
			const { data, error } = await supabase
				.from(table)
				.select('draft')
				.eq('id', 1)
				.eq('revision', revision)
				.maybeSingle();
			if (missingTable(error)) return setup;
			if (error) return unavailable;
			if (!data) return conflict;
			changes.published = profileCopy(data.draft, { publishing: true });
		} else {
			changes.published = null;
		}
	} catch (error) {
		return { status: 400, error: error.message };
	}
	const { data, error } = await supabase
		.from(table)
		.update(changes)
		.eq('id', 1)
		.eq('revision', revision)
		.select(fields)
		.maybeSingle();
	if (missingTable(error)) return setup;
	if (error) return unavailable;
	return data ? { entry: data } : conflict;
}
