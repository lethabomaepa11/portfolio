import sanitizeHtml from 'sanitize-html';

const safeSchemes = ['http', 'https', 'mailto'];

export const sanitizeRichText = (html) =>
	sanitizeHtml(String(html ?? ''), {
		allowedTags: [
			'h1',
			'h2',
			'h3',
			'h4',
			'p',
			'br',
			'strong',
			'em',
			'u',
			's',
			'blockquote',
			'pre',
			'code',
			'ul',
			'ol',
			'li',
			'a',
			'figure',
			'figcaption',
			'img',
			'video',
			'source',
			'div',
			'span',
			'hr'
		],
		allowedAttributes: {
			a: ['href', 'target', 'rel'],
			img: ['src', 'alt', 'width', 'height', 'loading'],
			video: ['src', 'controls', 'poster', 'preload'],
			source: ['src', 'type'],
			figure: ['class'],
			figcaption: ['class'],
			div: ['class'],
			span: ['class'],
			code: ['class'],
			pre: ['class']
		},
		allowedSchemes: safeSchemes,
		allowedSchemesByTag: {
			img: ['http', 'https'],
			video: ['http', 'https'],
			source: ['http', 'https']
		},
		transformTags: {
			a: sanitizeHtml.simpleTransform('a', { rel: 'noreferrer noopener', target: '_blank' }, true),
			img: sanitizeHtml.simpleTransform('img', { loading: 'lazy' }, true)
		}
	});

export const sanitizeMarkdownHtml = (html) =>
	sanitizeHtml(String(html ?? ''), {
		allowedTags: ['p', 'br', 'strong', 'em', 'code', 'pre', 'ul', 'ol', 'li', 'a', 'blockquote'],
		allowedAttributes: { a: ['href', 'target', 'rel'], code: ['class'] },
		allowedSchemes: safeSchemes,
		transformTags: {
			a: sanitizeHtml.simpleTransform('a', { rel: 'noreferrer noopener', target: '_blank' }, true)
		}
	});
