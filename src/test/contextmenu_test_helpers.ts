/**
 * Shared test utilities specific to contextmenu components.
 * Provides helpers for mounting contextmenu components and setting up actions.
 */

import { flushSync, type Component } from 'svelte';
import { assert, vi } from 'vitest';

import { CONTEXTMENU_LONGPRESS_DURATION_DEFAULT } from '#lib/contextmenu_helpers.ts';
import { contextmenu_attachment, ContextmenuState } from '#lib/contextmenu_state.svelte.ts';
import { create_contextmenu_event, create_touch_event, mount_component } from './test_helpers.ts';

// jsdom has no `ResizeObserver`, which the menu's size bindings need
globalThis.ResizeObserver ??= class {
	observe(): void {}
	unobserve(): void {}
	disconnect(): void {}
};

/**
 * Create a test contextmenu with standard layout dimensions.
 * This is the standard test setup used across contextmenu tests.
 */
export const create_test_contextmenu = (): ContextmenuState => {
	const cm = new ContextmenuState();
	cm.layout.width = 1024;
	cm.layout.height = 768;
	return cm;
};

/**
 * Mount a contextmenu root component with a contextmenu instance.
 * Provides default empty children snippet and merges additional props.
 *
 * @param Component - the contextmenu root component to mount (ContextmenuRoot or Safari variant)
 * @param contextmenu - optional contextmenu instance (uses default if not provided)
 * @param props - additional props to pass to the component
 */
export const mount_contextmenu_root = <TProps extends Record<string, any>>(
	Component: Component<TProps>,
	contextmenu?: ContextmenuState,
	props: Record<string, any> = {}
): { instance: any; container: HTMLElement; contextmenu: ContextmenuState } => {
	const cm = contextmenu || create_test_contextmenu();
	const result = mount_component(Component, {
		contextmenu: cm,
		children: (() => {
			// Empty children snippet
		}) as any,
		...props
	} as any);

	return { ...result, contextmenu: cm };
};

/**
 * Setup contextmenu attachment on an element with test params.
 * This registers the element so it responds to contextmenu events.
 *
 * Flushes pending Svelte effects so a freshly mounted root's window listeners
 * (e.g. the Safari-compat root's touch listener attachment) are live before the
 * test dispatches events. Async only for call-site compatibility - the many
 * existing `await`ed usages.
 *
 * @param element - the HTML or SVG element to setup
 * @param params - array of contextmenu params (entries, snippets, etc.)
 * @returns cleanup function to call when done
 */
export const setup_contextmenu_attachment = async (
	element: HTMLElement | SVGElement,
	params: Array<any>
): Promise<(() => void) | void> => {
	flushSync();
	return contextmenu_attachment(params)(element);
};

/**
 * Appends an element to `container` with a menu of one entry. A root ignores a touch on the
 * window itself, and opens nothing on an element without a menu, so a test that expects no
 * menu passes for the wrong reason without a target like this.
 */
export const create_menu_target = <T extends keyof HTMLElementTagNameMap = 'div'>(
	container: HTMLElement,
	tag: T = 'div' as T
): HTMLElementTagNameMap[T] => {
	const target = document.createElement(tag);
	container.appendChild(target);
	flushSync(); // the root's listeners are live, as in `setup_contextmenu_attachment`
	contextmenu_attachment([
		{ snippet: 'text', props: { label: 'Test', icon: '🧪', run: () => undefined } }
	])(target);
	return target;
};

/** Dispatches a touch event on `target`, with a touch at each of `points`. */
export const touch = (
	target: HTMLElement,
	type: 'touchstart' | 'touchmove' | 'touchend' | 'touchcancel',
	points: Array<[x: number, y: number]> = [],
	options?: TouchEventInit
): TouchEvent => {
	const event = create_touch_event(
		type,
		points.map(([clientX, clientY]) => ({ clientX, clientY, target })),
		options
	);
	target.dispatchEvent(event);
	return event;
};

/**
 * Options for customizing shared test factories based on component variations.
 * Used by test factory modules in contextmenu_test_*.ts files.
 */
export interface SharedTestOptions {
	/**
	 * Whether the component requires longpress (touch) to open instead of contextmenu event.
	 * Set to true for Safari compatibility variant.
	 */
	requires_longpress?: boolean;
}

/**
 * Opens the menu of `target` the way the root under test does: with a longpress, which needs fake
 * timers, or with a `contextmenu` event. Returns the menu's element.
 */
export const open_menu = (
	target: HTMLElement,
	{ requires_longpress = false }: SharedTestOptions = {}
): HTMLElement => {
	if (requires_longpress) {
		touch(target, 'touchstart', [[100, 200]]);
		vi.advanceTimersByTime(CONTEXTMENU_LONGPRESS_DURATION_DEFAULT);
	} else {
		target.dispatchEvent(create_contextmenu_event(100, 200));
	}
	flushSync();
	const menu = document.querySelector<HTMLElement>('.contextmenu');
	assert.ok(menu, 'the menu opened');
	return menu;
};
