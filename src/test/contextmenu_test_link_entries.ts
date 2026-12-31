/**
 * Shared link entry tests for contextmenu components: a right-click on a link in the menu goes to
 * the browser, whose own menu has the actions for a link.
 */

import { describe, test, assert, afterEach, beforeEach, vi } from 'vitest';
import { flushSync } from 'svelte';
import { on } from 'svelte/events';

import {
	unmount_component,
	create_contextmenu_event,
	create_keyboard_event
} from './test_helpers.ts';
import {
	mount_contextmenu_root,
	open_menu,
	setup_contextmenu_attachment,
	type SharedTestOptions
} from './contextmenu_test_helpers.ts';

const HREF = 'https://ui.fuz.dev/';

export const create_shared_link_entry_tests = (
	Component: any,
	component_name: string,
	options: SharedTestOptions = {}
): void => {
	describe(`${component_name} - Link Entry Handling`, () => {
		let mounted: ReturnType<typeof mount_contextmenu_root>;

		beforeEach(() => {
			if (options.requires_longpress) vi.useFakeTimers();
			mounted = mount_contextmenu_root(Component);
		});

		afterEach(async () => {
			await unmount_component(mounted.instance, mounted.container);
			vi.useRealTimers();
		});

		/** Opens a menu of `params`, and returns the links in it. */
		const open_links = async (params: Array<any>): Promise<Array<HTMLAnchorElement>> => {
			const target = document.createElement('div');
			mounted.container.appendChild(target);
			await setup_contextmenu_attachment(target, params);
			return Array.from(open_menu(target, options).querySelectorAll('a'));
		};

		test('a right-click on each link goes to the browser and leaves the menu as it was', async () => {
			const { contextmenu } = mounted;
			const links = await open_links([
				{ snippet: 'text', props: { label: 'Test', icon: '🧪', run: () => undefined } },
				{ snippet: 'link', props: { href: HREF } },
				{ snippet: 'link', props: { href: 'https://fuz.dev/' } }
			]);
			assert.deepEqual(
				links.map((l) => l.getAttribute('href')),
				[HREF, 'https://fuz.dev/']
			);
			const { x, y, params } = contextmenu;

			// a root on the window would open its own menu for the `<a>`
			let heard_on_window = 0;
			const off = on(window, 'contextmenu', () => heard_on_window++);
			for (const link of links) {
				const event = create_contextmenu_event(150, 250);
				link.dispatchEvent(event);
				assert.isFalse(event.defaultPrevented);
			}
			off();

			assert.strictEqual(heard_on_window, 0);
			assert.isTrue(contextmenu.opened);
			assert.strictEqual(contextmenu.x, x);
			assert.strictEqual(contextmenu.y, y);
			assert.strictEqual(contextmenu.params, params);
		});

		test('keyboard selection highlights the link', async () => {
			const [link] = await open_links([{ snippet: 'link', props: { href: HREF } }]);
			assert.ok(link);
			assert.isFalse(link.classList.contains('selected'));

			window.dispatchEvent(create_keyboard_event('ArrowDown'));
			flushSync();
			assert.isTrue(link.classList.contains('selected'));
		});

		test('a right-click on a link of the page opens a menu with an entry for it', () => {
			const { container, contextmenu } = mounted;
			const link = document.createElement('a');
			link.href = HREF;
			container.appendChild(link);
			flushSync();

			const event = create_contextmenu_event(150, 250);
			link.dispatchEvent(event);

			assert.isTrue(event.defaultPrevented);
			assert.deepEqual(contextmenu.params, [{ snippet: 'link', props: { href: HREF } }]);
		});
	});
};
