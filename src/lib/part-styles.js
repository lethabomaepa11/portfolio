import { partIds } from './part-ids.js';
export const validRecord = (value) =>
	typeof value === 'string' && /^[a-zA-Z0-9_-]{1,128}$/.test(value);
const known = new Set(partIds);
export const sizes = { base: '', tablet: '(max-width: 1024px)', phone: '(max-width: 640px)' };
export const hexColor = /^#[0-9a-f]{6}$/i;
export const isWorkspacePart = (id) => id.startsWith('workspace-');
export const controls = {
	display: ['none'],
	color: ['hex'],
	'background-color': ['hex'],
	'border-color': ['hex'],
	'border-width': [0, 12],
	'border-style': ['none', 'solid', 'dashed', 'dotted'],
	'line-height': [12, 120],
	'letter-spacing': [-4, 16],
	'font-size': [12, 96],
	'font-weight': [300, 900],
	'padding-block': [0, 100],
	'padding-inline': [0, 80],
	'margin-block-start': [0, 120],
	gap: [0, 80],
	'border-radius': [0, 80],
	'max-width': [40, 1600],
	'text-align': ['start', 'center', 'end'],
	'align-items': ['start', 'center', 'end', 'stretch'],
	'justify-content': ['start', 'center', 'end', 'space-between'],
	'object-fit': ['cover', 'contain']
};
function entries(value) {
	if (!value || typeof value !== 'object' || Array.isArray(value))
		throw Error('Invalid component settings.');
	return Object.entries(value);
}
export function normalizeParts(parts = {}) {
	const result = {};
	for (const [id, variants] of entries(parts)) {
		const [template, record, ...extra] = id.split('@');
		if (!known.has(template) || extra.length || (record !== undefined && !validRecord(record)))
			throw Error('Unknown portfolio component.');
		for (const [size, styles] of entries(variants)) {
			if (!Object.hasOwn(sizes, size)) throw Error('Unknown viewport.');
			for (const [key, value] of entries(styles)) {
				const options = controls[key];
				if (
					!Object.hasOwn(controls, key) ||
					(key === 'display' && isWorkspacePart(id)) ||
					!(typeof options[0] === 'number'
						? Number.isInteger(value) && value >= options[0] && value <= options[1]
						: options[0] === 'hex'
							? typeof value === 'string' && hexColor.test(value)
							: options.includes(value))
				)
					throw Error('Invalid component style.');
				((result[id] ??= {})[size] ??= {})[key] = value;
			}
		}
	}
	return result;
}
export function partCss(input) {
	const parts = normalizeParts(input);
	return Object.entries(sizes)
		.map(([size, query]) => {
			const rules = Object.entries(parts)
				.map(([id, variants]) => {
					if (!variants[size]) return '';
					const values = Object.entries(variants[size]).map(
						([key, value]) =>
							key +
							':' +
							value +
							(typeof value === 'number' && key !== 'font-weight' ? 'px' : '') +
							'!important'
					);
					const [template, record] = id.split('@');
					const target = '[data-part="' + template + '"]';
					const scope = '[data-record="' + record + '"]';
					const selector = record ? scope + target + ',' + scope + ' ' + target : target;
					return selector + '{' + values.join(';') + '}';
				})
				.join('');
			return rules && query ? '@media ' + query + '{' + rules + '}' : rules;
		})
		.join('');
}
export function workspaceParts(parts = {}) {
	return Object.fromEntries(Object.entries(parts).filter(([id]) => isWorkspacePart(id)));
}
export function partStyleTag(parts) {
	return '<style>' + partCss(parts) + '</style>';
}
