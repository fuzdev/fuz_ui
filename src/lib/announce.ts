import { insert_in_layer } from './top_layer.ts';

/**
 * How long the region is in the page and empty before it gets a message, in milliseconds. A
 * screen reader can miss the text of a region that was just added, and the same text again
 * without a gap.
 */
const ANNOUNCE_DELAY = 100;

/** How long a message stays, in milliseconds, so it isn't found on the page long after. */
const ANNOUNCE_DURATION = 5000;

// one for the page, since a region of its own in each component would be in the way of the
// layout, the markup, and the accessible name around it
let region: HTMLElement | undefined;
let timeout: NodeJS.Timeout | undefined;
let last_id = 0;

/**
 * Has a screen reader say `message`, after what it's saying now, for a change that otherwise
 * only shows on the screen. Nothing shows. It waits a moment first, and a message announced
 * in that time replaces it.
 *
 * @param element - what the message is about. When it's in a modal or a fullscreen element,
 * the message goes there too, since a screen reader may not reach the rest of the page.
 * Without one it goes at the end of the page
 * @returns a function that takes the message back, or does nothing once another replaced it
 *
 * @internal
 */
export const announce = (message: string, element: Element | null | undefined): (() => void) => {
	if (!region) {
		// set in code, so declare it for fuz_css extraction, or the messages show on the page
		// @fuz-classes sr_only
		region = document.createElement('div');
		region.role = 'status';
		region.className = 'sr_only';
	}
	const el = region;
	const modal = element?.closest(':modal, [aria-modal="true"]');
	if (modal && !modal.contains(document.body)) {
		if (el.parentNode !== modal) insert_in_layer(modal, el);
	} else if (el.parentNode !== document.body) {
		document.body.append(el);
	}

	const id = ++last_id;
	const clear = (): void => {
		if (id !== last_id) return;
		clearTimeout(timeout);
		el.textContent = '';
	};
	clear();
	timeout = setTimeout(() => {
		el.textContent = message;
		timeout = setTimeout(clear, ANNOUNCE_DURATION);
	}, ANNOUNCE_DELAY);
	return clear;
};
