// @vitest-environment jsdom

import { describe, test, assert, afterEach, beforeEach, vi } from 'vitest';
import { createRawSnippet, flushSync } from 'svelte';

import { DocsLinks } from '#lib/docs_helpers.svelte.ts';
import TomeContent from '#lib/TomeContent.svelte';
import { create_intersection_observer_mock, create_test_tome } from './docs_test_helpers.ts';
import DocsPageHarness from './DocsPageHarness.svelte';
import { mount_component, unmount_component } from './test_helpers.ts';

const mock_page = vi.hoisted(() => ({ url: new URL('https://fuz.test/docs') }));
vi.mock('$app/state', () => ({ page: mock_page }));
vi.mock('$app/paths', () => ({ resolve: (path: string) => path }));

let intersection: ReturnType<typeof create_intersection_observer_mock>;
let mounted: { instance: any; container: HTMLElement } | null = null;

beforeEach(() => {
	intersection = create_intersection_observer_mock();
	vi.stubGlobal('IntersectionObserver', intersection.IntersectionObserver);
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
	const mount_content = (tome = create_test_tome('a'), docs_links = new DocsLinks()): DocsLinks => {
		mounted = mount_component(DocsPageHarness as any, {
			Component: TomeContent,
			docs_links,
			props: { tome, children: createRawSnippet(() => ({ render: () => '<p>content</p>' })) }
		});
		flushSync();
		return docs_links;
	};

	test.each(cases)('at %s observes its %s', (pathname, expected) => {
		mock_page.url = new URL(pathname, 'https://fuz.test');
		mount_content();
		assert.deepEqual(
			intersection.observed.map((el) => el.tagName),
			[expected]
		);
	});

	test('takes the docs root from `docs_links_context`, and so does its header', () => {
		mock_page.url = new URL('https://fuz.test/guide');
		mount_content(create_test_tome('a'), new DocsLinks('/guide'));
		assert.deepEqual(
			intersection.observed.map((el) => el.tagName),
			['SECTION']
		);
		assert.strictEqual(
			mounted!.container.querySelector('.tome-header a')?.getAttribute('href'),
			'/guide/a'
		);
	});

	test.each(['/docs', '/docs/a'])(
		'at %s its page link is highlighted while in view',
		(pathname) => {
			mock_page.url = new URL(pathname, 'https://fuz.test');
			const docs_links = mount_content(create_test_tome('a', { title: 'A title' }));
			assert.deepEqual(
				docs_links.docs_links.map((l) => [l.text, l.fragment]),
				[['A title', 'a']]
			);
			intersection.report(true);
			assert.isTrue(docs_links.fragments_onscreen.has('a'));
			intersection.report(false);
			assert.isFalse(docs_links.fragments_onscreen.has('a'));
		}
	);

	test('leaves no page link or highlight when it unmounts', async () => {
		mock_page.url = new URL('https://fuz.test/docs/a');
		const docs_links = mount_content();
		intersection.report(true);
		await unmount_component(mounted!.instance, mounted!.container);
		mounted = null;
		assert.lengthOf(docs_links.docs_links, 0);
		assert.strictEqual(docs_links.fragments_onscreen.size, 0);
	});
});
