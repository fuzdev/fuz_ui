// @vitest-environment jsdom

import { describe, test, assert, afterEach, beforeEach, vi } from 'vitest';
import { createRawSnippet, flushSync } from 'svelte';

import TomeContent from '#lib/TomeContent.svelte';
import { create_test_tome } from './docs_test_helpers.ts';
import DocsPageHarness from './DocsPageHarness.svelte';
import { mount_component, unmount_component } from './test_helpers.ts';

const mock_page = vi.hoisted(() => ({ url: new URL('https://fuz.test/docs') }));
vi.mock('$app/state', () => ({ page: mock_page }));
vi.mock('$app/paths', () => ({ resolve: (path: string) => path }));

let observed: Array<Element> = [];

class IntersectionObserverMock {
	observe = (el: Element): void => {
		observed.push(el);
	};
	unobserve = vi.fn();
	disconnect = vi.fn();
}

let mounted: { instance: any; container: HTMLElement } | null = null;

beforeEach(() => {
	observed = [];
	vi.stubGlobal('IntersectionObserver', IntersectionObserverMock);
});

afterEach(async () => {
	if (mounted) {
		await unmount_component(mounted.instance, mounted.container);
		mounted = null;
	}
	vi.unstubAllGlobals();
});

describe('TomeContent', () => {
	const cases: Array<[pathname: string, expected: string]> = [
		['/docs', 'SECTION'],
		['/docs/', 'SECTION'],
		['/docs/a', 'HEADER'],
		['/docs/a/', 'HEADER']
	];
	test.each(cases)('at %s observes its %s', (pathname, expected) => {
		mock_page.url = new URL(pathname, 'https://fuz.test');
		const tome = create_test_tome('a');
		mounted = mount_component(DocsPageHarness as any, {
			Component: TomeContent,
			props: { tome, children: createRawSnippet(() => ({ render: () => '<p>content</p>' })) }
		});
		flushSync();
		assert.deepEqual(
			observed.map((el) => el.tagName),
			[expected]
		);
	});
});
