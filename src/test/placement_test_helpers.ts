/**
 * Layout stand-ins for tests of anchored placement. jsdom lays nothing out:
 * every rect and offset size is zero, and an anchor with no area counts as
 * out of view.
 *
 * @module
 */

/** jsdom's window, which stands in for the viewport: its root element reports no client size. */
export const TEST_VIEWPORT_WIDTH = 1024;
export const TEST_VIEWPORT_HEIGHT = 768;

/**
 * Gives `element` a bounding rect, as `getBoundingClientRect` reports it.
 *
 * @mutates element - replaces its `getBoundingClientRect`
 */
export const stub_rect = (
	element: Element,
	rect: { top: number; left: number; width: number; height: number }
): void => {
	element.getBoundingClientRect = () => new DOMRect(rect.left, rect.top, rect.width, rect.height);
};

/**
 * Gives `element` an untransformed size, as `offsetWidth` and `offsetHeight` report it.
 *
 * @mutates element - defines its `offsetWidth` and `offsetHeight`
 */
export const stub_size = (element: HTMLElement, width: number, height: number): void => {
	Object.defineProperty(element, 'offsetWidth', { configurable: true, value: width });
	Object.defineProperty(element, 'offsetHeight', { configurable: true, value: height });
};

/** Resolves after the next animation frame's callbacks, those registered before it included. */
export const next_frame = (): Promise<void> =>
	new Promise((resolve) => requestAnimationFrame(() => resolve()));

/**
 * Makes `element` answer one selector as given, leaving the rest to the
 * real `matches`: jsdom never matches `:focus-visible` or `:popover-open`.
 *
 * @mutates element - replaces its `matches`
 */
export const stub_matches = (element: Element, selector: string, get: () => boolean): void => {
	const matches = element.matches.bind(element);
	element.matches = ((s: string) => (s === selector ? get() : matches(s))) as Element['matches'];
};
