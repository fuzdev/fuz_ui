/**
 * Shared nested element tests for contextmenu components: a right-click in the open menu goes to
 * the browser, however deep and however late the element was added.
 */

import { describe, test, assert, afterEach, beforeEach, vi } from 'vitest';

import { unmount_component, create_contextmenu_event } from './test_helpers.ts';
import {
	create_menu_target,
	mount_contextmenu_root,
	open_menu,
	type SharedTestOptions
} from './contextmenu_test_helpers.ts';

export const create_shared_nested_tests = (
	Component: any,
	component_name: string,
	options: SharedTestOptions = {}
): void => {
	describe(`${component_name} - Nested Element Handling`, () => {
		let mounted: ReturnType<typeof mount_contextmenu_root>;

		beforeEach(() => {
			if (options.requires_longpress) vi.useFakeTimers();
			mounted = mount_contextmenu_root(Component);
		});

		afterEach(async () => {
			await unmount_component(mounted.instance, mounted.container);
			vi.useRealTimers();
		});

		/** Right-clicks `target`, and asserts that the browser gets it and the menu stays as it was. */
		const assert_left_to_browser = (target: Element): void => {
			const { contextmenu } = mounted;
			const { x, y, params } = contextmenu;
			const event = create_contextmenu_event(150, 250);
			target.dispatchEvent(event);
			assert.isFalse(event.defaultPrevented);
			assert.isTrue(contextmenu.opened);
			assert.strictEqual(contextmenu.x, x);
			assert.strictEqual(contextmenu.y, y);
			assert.strictEqual(contextmenu.params, params);
		};

		test('a right-click on the menu and its entry goes to the browser', () => {
			const menu = open_menu(create_menu_target(mounted.container), options);
			assert_left_to_browser(menu);
			assert_left_to_browser(menu.querySelector('[role="menuitem"]')!);
		});

		// with a menu of its own, so that without the containment check there's one to open
		test('a right-click on an element added to the open menu goes to the browser', () => {
			const menu = open_menu(create_menu_target(mounted.container), options);
			assert_left_to_browser(create_menu_target(menu));
			assert_left_to_browser(create_menu_target(create_menu_target(menu, 'menu')));
		});
	});
};
