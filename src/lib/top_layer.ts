/**
 * Helpers for surfaces in the browser's top layer, like a popover, a tooltip, or a context
 * menu.
 *
 * @module
 */

/** The nearest dialog or popover `element` is in, or is, whether open or not. */
export const to_enclosing_layer = (element: Element | null | undefined): HTMLElement | null =>
	element?.closest<HTMLElement>('dialog, [popover]') ?? null;

/**
 * Puts `surface` in `layer`, so it isn't inert while `layer` is a modal dialog and a click
 * on it isn't outside `layer`. Call it before showing the surface, since moving a shown
 * popover hides it. No-ops when it's in place.
 *
 * It goes ahead of the layer's last element. At the end, it would take `:last-child` from
 * that element, which would then get the margin fuz_css gives the rest. In a layer with a
 * single element, that one stops being a `:first-child` instead.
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

const surface_origins: WeakMap<Element, Element> = new WeakMap();

/**
 * Records the element that `surface` was opened from, for `opened_from_within`.
 *
 * @internal
 */
export const set_surface_origin = (surface: Element, origin: Element | null | undefined): void => {
	if (origin) surface_origins.set(surface, origin);
	else surface_origins.delete(surface);
};

/**
 * Whether `target` is in a contextmenu that was opened from inside `container`. The menu renders
 * elsewhere in the document, so `contains` doesn't tell.
 *
 * @internal
 */
export const opened_from_within = (
	target: EventTarget | null,
	container: Element | null | undefined
): boolean => {
	const surface = target instanceof Element ? target.closest('.contextmenu') : null;
	const origin = surface && surface_origins.get(surface);
	return !!origin && !!container?.contains(origin);
};

/**
 * The focused element, looked up through open shadow roots, whose host the document gives. A
 * host can't always take the focus back for the element inside it.
 *
 * @internal
 */
export const get_focused_element = (): (Element & HTMLOrSVGElement) | null => {
	let active = document.activeElement;
	while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
	return active as (Element & HTMLOrSVGElement) | null;
};

/**
 * Whether the focus is in `layer` or on nothing, as after the focused element is removed. A
 * closing layer that returns the focus only then doesn't take it from what moved it away.
 *
 * @internal
 */
export const focus_is_in_or_lost = (layer: Element): boolean => {
	const active = document.activeElement;
	return !active || active === document.body || layer.contains(active);
};

/**
 * Whether an open modal has the page to itself with `element` outside it, so Escape is the
 * modal's and not `element`'s. A modal (`:modal`) is a `<dialog>` shown with `showModal()`,
 * or a fullscreen element.
 *
 * With several modals open only the top one counts, and the DOM doesn't say which that is:
 * the first in the document can be the one underneath. A modal the focus is in counts as
 * the top one, since a modal dialog makes everything outside it inert. Failing that, the
 * modal `element` is in does.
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
