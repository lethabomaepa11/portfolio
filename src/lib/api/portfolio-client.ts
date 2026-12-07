import {
	getEditorBlogPosts,
	getEditorDesign,
	getPublicPortfolio,
	postEditorDesign
} from './generated/portfolio';
import { DesignWriteRequest as writeRequestSchema } from './generated/models';
import type {
	DesignWriteRequest,
	DesignWriteResponseOutput,
	EditorBlogListResponseOutput,
	EditorDesignResponseOutput,
	PortfolioResponseOutput
} from './generated/models';

export type {
	DesignSection,
	DesignWriteRequest,
	DesignWriteResponse,
	EditorBlogListResponse,
	EditorDesignResponse,
	PortfolioDesign,
	PortfolioExperience,
	PortfolioInfo,
	PortfolioProject,
	PortfolioResponse,
	PortfolioWork
} from './generated/models';

const fallbackByStatus: Partial<Record<number, string>> = {
	400: 'The portfolio API rejected these settings.',
	401: 'Your editor session expired. Sign in again.',
	409: 'The design changed elsewhere. Reload and try again.',
	503: 'The portfolio API is temporarily unavailable.'
};

export class PortfolioApiError extends Error {
	constructor(
		public readonly status: number,
		message: string,
		options?: ErrorOptions
	) {
		super(message, options);
		this.name = 'PortfolioApiError';
	}
}

function readSuccess<T>(result: { data: unknown; status: number; headers: Headers }): T {
	if (result.status !== 200) {
		const body = result.data;
		const knownError =
			typeof body === 'object' && body !== null && 'error' in body && typeof body.error === 'string'
				? body.error
				: undefined;
		throw new PortfolioApiError(
			result.status,
			knownError ?? fallbackByStatus[result.status] ?? 'The portfolio API request failed.'
		);
	}
	if (!result.headers.get('content-type')?.toLowerCase().includes('json')) {
		throw new PortfolioApiError(502, 'The portfolio API did not return JSON.');
	}
	// Orval parsed every JSON success response against the generated schema.
	return result.data as T;
}

async function read<T>(
	request: () => Promise<{ data: unknown; status: number; headers: Headers }>
): Promise<T> {
	try {
		return readSuccess<T>(await request());
	} catch (cause) {
		if (
			cause instanceof PortfolioApiError ||
			(cause instanceof Error && cause.name === 'AbortError')
		)
			throw cause;
		throw new PortfolioApiError(502, 'The portfolio API response could not be validated.', {
			cause
		});
	}
}

export const fetchPublicPortfolio = (fetcher?: typeof fetch, options?: RequestInit) =>
	read<PortfolioResponseOutput>(() => getPublicPortfolio(options, fetcher));

export const fetchEditorDesign = (fetcher?: typeof fetch, options?: RequestInit) =>
	read<EditorDesignResponseOutput>(() =>
		getEditorDesign({ ...options, cache: 'no-store' }, fetcher)
	);

export const writeEditorDesign = async (
	body: DesignWriteRequest,
	fetcher?: typeof fetch,
	options?: RequestInit
): Promise<DesignWriteResponseOutput> => {
	const parsed = writeRequestSchema.safeParse(body);
	if (!parsed.success || (parsed.data.action === 'save' && !parsed.data.draft)) {
		throw new PortfolioApiError(400, 'The design or editor revision is invalid.');
	}
	return read(() => postEditorDesign(parsed.data, { ...options, cache: 'no-store' }, fetcher));
};

export const fetchEditorBlogPosts = (fetcher?: typeof fetch, options?: RequestInit) =>
	read<EditorBlogListResponseOutput>(() =>
		getEditorBlogPosts({ ...options, cache: 'no-store' }, fetcher)
	);
