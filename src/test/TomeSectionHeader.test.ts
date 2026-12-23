// @vitest-environment jsdom

import { describe, test, assert, afterEach, beforeEach, vi } from 'vitest';
import { flushSync } from 'svelte';

import { DocsLinks } from '#lib/docs_helpers.svelte.ts';
import TomeSectionHeaderHarness from './TomeSectionHeaderHarness.svelte';
import { mount_component, unmount_component } from './test_helpers.ts';

const mock_page = vi.hoisted(() => ({ url: new URL('https://fuz.test/docs') }));
vi.mock('$app/state', () => ({ page: mock_page }));
vi.mock('$app/paths', () => ({ resolve: (path: string) => path }));

class IntersectionObserverMock {
	observe = vi.fn();
	unobserve = vi.fn();
	disconnect = vi.fn();
}

let mounted: { instance: any; container: HTMLElement } | null = null;

beforeEach(() => {
	vi.stubGlobal('IntersectionObserver', IntersectionObserverMock);
});

afterEach(async () => {
	if (mounted) {
		await unmount_component(mounted.instance, mounted.container);
		mounted = null;
	}
	vi.unstubAllGlobals();
});

describe('TomeSectionHeader', () => {
	const cases: Array<[pathname: string, expected: Array<string>]> = [
		['/docs/a', ['Section']],
		['/docs/a/', ['Section']],
		['/docs', []],
		['/docs/', []]
	];
	test.each(cases)('its page links at %s', (pathname, expected) => {
		mock_page.url = new URL(pathname, 'https://fuz.test');
		const docs_links = new DocsLinks();
		mounted = mount_component(TomeSectionHeaderHarness as any, { docs_links, text: 'Section' });
		flushSync();
		assert.deepEqual(
			docs_links.docs_links.map((l) => l.text),
			expected
		);
	});

	test('one that unmounts can mount again', () => {
		mock_page.url = new URL('https://fuz.test/docs/a');
		const docs_links = new DocsLinks();
		mounted = mount_component(TomeSectionHeaderHarness as any, { docs_links, text: 'Section' });
		flushSync();
		mounted.instance.set_header_count(0);
		flushSync();
		assert.lengthOf(docs_links.docs_links, 0);
		mounted.instance.set_header_count(1);
		flushSync();
		assert.lengthOf(docs_links.docs_links, 1);
	});

	test('a second in the same section throws', () => {
		const props = { docs_links: new DocsLinks(), text: 'Section', initial_header_count: 2 };
		assert.throws(
			() => mount_component(TomeSectionHeaderHarness as any, props),
			'TomeSection already has header "Section"'
		);
	});
});
