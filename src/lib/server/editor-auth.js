const COOKIE_NAME = 'portfolio_editor_session';
const SESSION_SECONDS = 60 * 60 * 8;

const digest = async (value) => {
	const bytes = new TextEncoder().encode(String(value ?? ''));
	const hash = await crypto.subtle.digest('SHA-256', bytes);
	return Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, '0')).join('');
};

const validKeys = (record) => {
	if (!record) return [];
	return [record.id, ...(Array.isArray(record.keys) ? record.keys : [])]
		.map((value) => String(value ?? '').trim())
		.filter(Boolean);
};

const getCredentialRecord = async (supabase) => {
	const { data, error } = await supabase.from('p').select('id, keys').limit(1).maybeSingle();
	if (error) return null;
	return data;
};

const verifyWithDatabase = async (supabase, functionName, parameters) => {
	const { data, error } = await supabase.rpc(functionName, parameters);
	return error ? null : data === true;
};

export const createEditorSession = async ({ supabase, cookies, key }) => {
	const submitted = String(key ?? '').trim();
	if (!submitted || submitted.length > 256) return false;

	const databaseMatch = await verifyWithDatabase(supabase, 'verify_editor_key', {
		p_candidate: submitted
	});
	if (databaseMatch === false) return false;
	if (databaseMatch === null) {
		const record = await getCredentialRecord(supabase);
		if (!validKeys(record).includes(submitted)) return false;
	}

	cookies.set(COOKIE_NAME, await digest(submitted), {
		path: '/',
		httpOnly: true,
		secure: true,
		sameSite: 'strict',
		maxAge: SESSION_SECONDS
	});
	return true;
};

export const hasEditorSession = async ({ supabase, cookies }) => {
	const token = cookies.get(COOKIE_NAME);
	if (!token || !/^[a-f0-9]{64}$/.test(token)) return false;

	const databaseMatch = await verifyWithDatabase(supabase, 'verify_editor_session', {
		p_session_hash: token
	});
	if (databaseMatch !== null) return databaseMatch;

	const record = await getCredentialRecord(supabase);
	for (const credential of validKeys(record)) {
		if ((await digest(credential)) === token) return true;
	}
	return false;
};

export const clearEditorSession = (cookies) => {
	cookies.delete(COOKIE_NAME, { path: '/' });
};
