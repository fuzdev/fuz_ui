/**
 * @vitest-environment jsdom
 */
import { describe, test, assert, vi, afterEach } from 'vitest';
import { flushSync } from 'svelte';

import DocsMenu from '#lib/DocsMenu.svelte';
import { mount_component, unmount_component } from './test_helpers.ts';

const mock_page = vi.hoisted(() => ({}) as { url: URL });
vi.mock('$app/state', () => ({ page: mock_page }));
vi.mock('$app/paths', () => ({ resolve: (path: string) => path }));

let mounted: { instance: any; container: HTMLElement } | null = null;

afterEach(async () => {
	if (mounted) {
		await unmount_component(mounted.instance, mounted.container);
		mounted = null;
	}
});

describe('DocsMenu', () => {
	test('the current link follows a navigation', () => {
		let url = $state.raw(new URL('https://fuz.test/docs/a'));
		Object.defineProperty(mock_page, 'url', { get: () => url });
		mounted = mount_component(DocsMenu as any, {
			tomes: ['a', 'b'].map((slug) => ({ slug, category: 'guide' }))
		});
		flushSync();
		const get_current = () =>
			Array.from(mounted!.container.querySelectorAll('[aria-current]'), (a) =>
				a.getAttribute('href')
			);
		assert.deepEqual(get_current(), ['/docs/a']);
		url = new URL('https://fuz.test/docs/b');
		flushSync();
		assert.deepEqual(get_current(), ['/docs/b']);
	});
});
