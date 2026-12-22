import type { Attachment } from 'svelte/attachments';

/**
 * Creates an attachment that focuses its element on mount, even when something else has the
 * focus. Svelte's `autofocus` attribute leaves the focus alone then, as when a click on a
 * button renders the element through `{#if}`.
 *
 * @param options - passed to `element.focus()` over a default of `{focusVisible: true}`,
 * which shows the focus ring
 */
export const autofocus =
	(options?: FocusOptions): Attachment<HTMLElement | SVGElement> =>
	(el) => {
		el.focus({ focusVisible: true, ...options });
	};
