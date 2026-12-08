import { validRecord } from './part-styles.js';
import { normalizeDesign } from './portfolio-builder.js';

export const canvasContext = Symbol('portfolio canvas');
export const canvasScope = 'portfolio-canvas';
export const insertMime = 'application/x-portfolio-component';
export const isCanvasChannel = (value) =>
	typeof value === 'string' && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(value);

const blockSelector = '[data-portfolio-block]';
const validBlockId = (value) => typeof value === 'string' && /^[a-z0-9-]{1,64}$/i.test(value);

export function connectPortfolioCanvas({ channel, update }) {
	if (!isCanvasChannel(channel) || window.parent === window) return;
	const origin = window.location.origin;
	const html = document.documentElement;
	const previousDark = html.classList.contains('dark');
	const abort = new AbortController();
	const options = { signal: abort.signal };
	const capture = { ...options, capture: true };
	let selected = null;
	let part = '';
	let record = '';
	const recordOf = (el) => {
		const scope = el.closest?.('[data-record]');
		// A group scopes its own controls, not reusable sections inside it.
		if (scope?.dataset.part === 'builder-group' && el.closest(blockSelector) !== scope.closest(blockSelector))
			return undefined;
		return scope?.dataset.record;
	};
	let lastTree = '';
	function catalog() {
		const seen = new Map();
		const rows = [];
		for (const el of document.querySelectorAll('[data-part]')) {
			const id = el.dataset.part;
			const instance = recordOf(el);
			const instances = seen.get(id) ?? [];
			if (validRecord(instance) && !instances.includes(instance)) instances.push(instance);
			if (seen.has(id)) continue;
			seen.set(id, instances);
			const parent = el.parentElement?.closest('[data-part]')?.dataset.part;
			const label =
				el.getAttribute('aria-label') ||
				el.getAttribute('alt') ||
				(el.childElementCount === 0 ? el.textContent.trim().slice(0, 42) : '');
			let depth = 0;
			for (let ancestor = el.parentElement; ancestor; ancestor = ancestor.parentElement)
				if (ancestor.hasAttribute('data-part')) depth++;
			rows.push({
				id,
				instances,
				parent,
				depth,
				label,
				block: blockAt(el)?.dataset.portfolioBlock
			});
		}
		const signature = JSON.stringify(rows);
		if (signature !== lastTree) {
			lastTree = signature;
			emit('parts', { rows });
		}
	}
	let dragged = null;
	let dragTarget = null;
	let frame = 0;
	let focusRevision = 0;
	let pendingFocus = null;
	const findBlock = (id) =>
		[...document.querySelectorAll(blockSelector)].find(
			(node) => node.getAttribute('data-portfolio-block') === id
		);
	const emit = (kind, extra = {}) =>
		window.parent.postMessage({ scope: canvasScope, channel, kind, ...extra }, origin);

	html.dataset.portfolioCanvas = '';
	const grip = document.createElement('button');
	grip.type = 'button';
	grip.textContent = 'Move section';
	grip.draggable = true;
	grip.setAttribute('tabindex', '-1');
	grip.dataset.portfolioGrip = '';
	grip.hidden = true;
	document.body.append(grip);

	function renderSelection() {
		frame = 0;
		catalog();
		for (const el of document.querySelectorAll('[data-part-selected]'))
			el.removeAttribute('data-part-selected');
		for (const el of document.querySelectorAll('[data-part]'))
			if (el.dataset.part === part && (!record || recordOf(el) === record))
				el.dataset.partSelected = '';
		for (const node of document.querySelectorAll('[data-portfolio-selected]')) {
			node.removeAttribute('data-portfolio-selected');
		}
		const node = selected ? findBlock(selected) : undefined;
		if (node) node.setAttribute('data-portfolio-selected', '');
		if (pendingFocus) {
			const target = findBlock(pendingFocus);
			pendingFocus = null;
			if (target) {
				const header = document.querySelector('.site-header')?.getBoundingClientRect().height ?? 55;
				window.scrollTo({
					top: Math.max(0, window.scrollY + target.getBoundingClientRect().top - header - 28),
					behavior: 'instant'
				});
			}
		}
		const bounds = node?.getBoundingClientRect();
		grip.hidden =
			!bounds || bounds.bottom < 70 || bounds.top + 8 > innerHeight || bounds.right < 100;
		if (!grip.hidden) {
			grip.style.top = Math.max(64, bounds.top + 8) + 'px';
			grip.style.left =
				Math.max(
					8,
					Math.min(innerWidth - grip.offsetWidth - 10, bounds.right - grip.offsetWidth - 8)
				) + 'px';
		}
	}

	function refresh() {
		if (!frame) frame = requestAnimationFrame(renderSelection);
	}

	function blockAt(target) {
		return target instanceof Element ? target.closest(blockSelector) : null;
	}
	function suppress(event) {
		event.preventDefault();
		event.stopImmediatePropagation();
	}

	function click(event) {
		const target = event.target;
		if (target === grip) return suppress(event);
		// Stop delegated link, button, form and navigation effects before reaching the page.
		suppress(event);
		part = target.closest?.('[data-part]')?.dataset.part ?? '';
		const block = blockAt(target);
		record = recordOf(target);
		if (part) emit('part', { part, record, block: block?.dataset.portfolioBlock });
		const id = block?.getAttribute('data-portfolio-block');
		if (validBlockId(id)) {
			selected = id;
			refresh();
			emit('select', { id, part });
		}
	}

	function dragOver(event) {
		const inserting = event.dataTransfer?.types?.includes(insertMime);
		if (!dragged && !inserting) return;
		suppress(event);
		if (inserting) event.dataTransfer.dropEffect = 'copy';
		const block = blockAt(event.target);
		if (dragTarget !== block) {
			dragTarget?.removeAttribute('data-portfolio-drop');
			dragTarget = block;
			const to = block?.getAttribute('data-portfolio-block');
			if (to && to !== dragged) block.setAttribute('data-portfolio-drop', '');
		}
	}

	function stopDragging() {
		dragTarget?.removeAttribute('data-portfolio-drop');
		dragTarget = null;
		dragged = null;
	}

	window.addEventListener(
		'message',
		(event) => {
			const message = event.data;
			if (
				event.origin !== origin ||
				event.source !== window.parent ||
				!message ||
				message.scope !== canvasScope ||
				message.channel !== channel ||
				message.kind !== 'design'
			)
				return;
			try {
				const design = normalizeDesign(message.design);
				if (message.viewportTheme === 'light' || message.viewportTheme === 'dark') {
					html.classList.toggle('dark', message.viewportTheme === 'dark');
					html.style.colorScheme = message.viewportTheme;
				}
				part = message.part ?? '';
				record = validRecord(message.record) ? message.record : '';
				selected = validBlockId(message.selectedId) ? message.selectedId : null;
				if (
					Number.isSafeInteger(message.reveal?.revision) &&
					message.reveal.revision > focusRevision &&
					validBlockId(message.reveal.id)
				) {
					focusRevision = message.reveal.revision;
					pendingFocus = message.reveal.id;
				}
				update(design);
				refresh();
			} catch {
				// Wait for a complete, valid snapshot; never interpret arbitrary input as markup.
			}
		},
		options
	);
	document.addEventListener('click', click, capture);
	document.addEventListener('auxclick', suppress, capture);
	document.addEventListener('submit', suppress, capture);
	document.addEventListener('contextmenu', suppress, capture);
	document.addEventListener(
		'keydown',
		(event) => {
			if (
				(event.key === 'Enter' || event.key === ' ') &&
				event.target instanceof Element &&
				event.target.closest('a,button,summary,input,select,textarea')
			) {
				click(event);
			}
		},
		capture
	);
	document.addEventListener(
		'dragstart',
		(event) => {
			if (event.target !== grip || !selected || !event.dataTransfer) return suppress(event);
			dragged = selected;
			event.dataTransfer.effectAllowed = 'move';
			event.dataTransfer.setData('text/plain', selected);
		},
		capture
	);
	document.addEventListener('dragover', dragOver, capture);
	document.addEventListener(
		'drop',
		(event) => {
			suppress(event);
			const to = blockAt(event.target)?.getAttribute('data-portfolio-block');
			const component = event.dataTransfer?.getData(insertMime);
			if (component && validBlockId(to)) emit('insert', { component, to });
			if (dragged && validBlockId(to) && to !== dragged) {
				emit('move', { from: dragged, to });
			}
			stopDragging();
		},
		capture
	);
	document.addEventListener('dragend', stopDragging, capture);
	window.addEventListener('resize', refresh, options);
	window.addEventListener('scroll', refresh, { ...options, passive: true });
	const observer = new ResizeObserver(refresh);
	observer.observe(document.body);
	const mutations = new MutationObserver(refresh);
	mutations.observe(document.body, { childList: true, subtree: true, characterData: true });
	emit('ready');
	refresh();

	return () => {
		abort.abort();
		observer.disconnect();
		mutations.disconnect();
		cancelAnimationFrame(frame);
		stopDragging();
		grip.remove();
		delete html.dataset.portfolioCanvas;
		html.classList.toggle('dark', previousDark);
		html.style.removeProperty('color-scheme');
	};
}
