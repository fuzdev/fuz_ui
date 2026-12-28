// @vitest-environment jsdom

/**
 * Tests for the browser's title that `Docs` sets, over navigation and changes of its texts and
 * library. docs.ssr.test.ts has the title for each URL.
 *
 * @module
 */

import { describe, test, assert, afterEach, beforeEach, vi } from 'vitest';
import { flushSync } from 'svelte';

import { FUZ_UI_TEXTS_EN, type FuzUiTexts } from '#lib/fuz_ui_texts.ts';
import { Library } from '#lib/library.svelte.ts';
import { create_test_tome } from './docs_test_helpers.ts';
import DocsTitleHarness from './DocsTitleHarness.svelte';
import { create_test_library } from './library_test_helpers.ts';
import { mount_component, unmount_component } from './test_helpers.ts';

// jsdom has none, and `svelte/reactivity/window` calls it as it's imported
vi.hoisted(() =>
	vi.stubGlobal('matchMedia', () => Object.assign(new EventTarget(), { matches: false }))
);

const mock_page = vi.hoisted(() => ({}) as { url: URL });
vi.mock('$app/state', () => ({ page: mock_page }));
vi.mock('$app/paths', () => ({ resolve: (path: string) => path }));

let url = $state.raw(new URL('https://fuz.test/docs'));
Object.defineProperty(mock_page, 'url', { get: () => url });

let mounted: ReturnType<typeof mount_component> | undefined;
let texts = $state.raw(FUZ_UI_TEXTS_EN);
let library = $state.raw(create_test_library());

const go = (path: string): string => {
	url = new URL(path, 'https://fuz.test');
	flushSync();
	return document.title;
};

const mount_docs = (props: { inner?: boolean } = {}): void => {
	mounted = mount_component(DocsTitleHarness as any, {
		tomes: [create_test_tome('a', { title: 'A' }), create_test_tome('b')],
		page_titles: {
			'/docs/b': 'mine',
			'/docs/x': 'x page',
			'/docs/a/own': 'below a',
			'/docs/z': 'A - pkg'
		},
		get texts() {
			return texts;
		},
		get library() {
			return library;
		},
		...props
	});
	flushSync();
};

beforeEach(() => {
	texts = FUZ_UI_TEXTS_EN;
	library = create_test_library();
	document.title = 'layout';
});

afterEach(async () => {
	if (mounted) await unmount_component(mounted.instance, mounted.container);
	mounted = undefined;
});

const other_texts: FuzUiTexts = {
	...FUZ_UI_TEXTS_EN,
	docs_title: ({ package_name }) => `${package_name}: docs`,
	docs_tome_title: ({ tome, package_name }) => `${package_name}: ${tome}`
};

describe('Docs title', () => {
	test("follows the page, unless it's a page with its own", () => {
		go('/docs/a');
		mount_docs();
		assert.strictEqual(document.title, 'A - pkg');
		assert.strictEqual(go('/docs/b'), 'mine');
		assert.strictEqual(go('/docs'), 'docs - pkg');
		assert.strictEqual(go('/docs/x'), 'x page');
		// `Docs` has the same title for these two as for the page before
		assert.strictEqual(go('/docs/y'), 'docs - pkg');
		assert.strictEqual(go('/docs/a/own'), 'below a');
		assert.strictEqual(go('/docs/a/b'), 'A - pkg');
		// its own, the same as the title of the page before
		assert.strictEqual(go('/docs/z'), 'A - pkg');
	});

	test('follows the texts and the library', () => {
		go('/docs/a');
		mount_docs();
		texts = other_texts;
		flushSync();
		assert.strictEqual(document.title, 'pkg: A');
		const { library_json } = create_test_library();
		library = new Library({
			...library_json,
			pkg_json: { ...library_json.pkg_json, name: 'other' }
		});
		flushSync();
		assert.strictEqual(document.title, 'other: A');
		assert.strictEqual(go('/docs'), 'other: docs');
	});

	for (const loaded of [true, false]) {
		test(`leaves a page's own ${loaded ? 'on load' : 'after navigation'}`, () => {
			go(loaded ? '/docs/b' : '/docs/a');
			mount_docs();
			assert.strictEqual(go('/docs/b'), 'mine');
			assert.strictEqual(go('/docs/b?q=1#hash'), 'mine');
		});
	}

	test('is the outer one with another `Docs` in the page', () => {
		go('/docs/a');
		mount_docs({ inner: true });
		assert.strictEqual(document.title, 'A - pkg');
		assert.strictEqual(go('/docs/b'), 'mine');
		texts = other_texts;
		assert.strictEqual(go('/docs/a'), 'pkg: A');
	});
});
