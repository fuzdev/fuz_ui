/**
 * Helpers for surfaces that sit in the browser's top layer, like a popover, a
 * tooltip, or a context menu: which layer an element is in, putting a surface
 * in one, and which layer a key belongs to while a modal is open.
 *
 * @module
 */

/**
 * The nearest dialog or popover `element` is in, or is, if any.
 */
export const to_enclosing_layer = (element: Element | null | undefined): HTMLElement | null =>
	element?.closest<HTMLElement>('dialog, [popover]') ?? null;

/**
 * Puts `surface` in `layer`, so it isn't inert while `layer` is a modal
 * dialog and a click on it isn't outside `layer`. Call it before showing the
 * surface, since moving a shown popover hides it. No-ops when it's in place.
 *
 * It goes ahead of the layer's last element, and not at the end, where the
 * element before it would stop being a `:last-child` and take on the margin
 * fuz_css gives the rest. In a layer with a single element, that one stops
 * being a `:first-child` instead.
 *
 * @mutates layer - inserts `surface` among its children
 */
export const insert_in_layer = (layer: Element, surface: Element): void => {
	const last =
		layer.lastElementChild === surface ? surface.previousElementSibling : layer.lastElementChild;
	if (!last) {
		if (surface.parentNode !== layer) layer.append(surface);
	} else if (surface.nextElementSibling !== last) {
		last.before(surface);
	}
};

/**
 * Whether an open modal (`:modal`: a `<dialog>` shown with `showModal()`, or
 * a fullscreen element) has the page to itself with `element` outside it, so
 * Escape is the modal's (its close request) and not `element`'s.
 *
 * With several modals open only the top one counts, and the DOM doesn't say
 * which that is: the first in the document can be the one underneath. The
 * focus does when it's in a modal, since everything outside the top one is
 * inert. Failing that, the modal `element` is in counts as the top one.
 *
 * @param element - the element whose layer would handle the key
 */
export const modal_excludes = (element: Element | null | undefined): boolean => {
	const top =
		document.activeElement?.closest(':modal') ??
		element?.closest(':modal') ??
		document.querySelector(':modal');
	return !!top && !(element && top.contains(element));
};
