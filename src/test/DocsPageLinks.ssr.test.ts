import { describe, test, assert, beforeEach, vi } from 'vitest';
import { render } from 'svelte/server';

import { DocsLinks } from '#lib/docs_helpers.svelte.ts';
import DocsPageLinks from '#lib/DocsPageLinks.svelte';
import DocsPageHarness from './DocsPageHarness.svelte';
import DocsPageLinksHarness from './DocsPageLinksHarness.svelte';

const mock_page = vi.hoisted(() => ({ url: new URL('https://fuz.test/docs/a') }));
vi.mock('$app/state', () => ({ page: mock_page }));
vi.mock('$app/paths', () => ({ resolve: (path: string) => path }));

beforeEach(() => {
	mock_page.url = new URL('https://fuz.test/docs/a');
});

/** The page links for `[fragment, depth]` pairs, rendered at `hash`. */
const render_links = (fragments: Array<[fragment: string, depth: number]>, hash = ''): string => {
	mock_page.url = new URL(hash, 'https://fuz.test/docs/a');
	const docs_links = new DocsLinks();
	for (const [fragment, depth] of fragments) {
		docs_links.add(
			{ id: fragment, fragment, text: fragment, tag: undefined, depth, parent_id: undefined },
			'/docs/a'
		);
	}
	return render(DocsPageHarness, { props: { Component: DocsPageLinks, docs_links } }).body;
};

/** The `href`s of the links in each `nav`. */
const get_nav_hrefs = (body: string): Array<Array<string>> =>
	Array.from(body.matchAll(/<nav[\s\S]*?<\/nav>/g), ([nav]) =>
		Array.from(nav.matchAll(/ href="([^"]*)"/g), (m) => m[1]!)
	);

describe('DocsPageLinks', () => {
	test('its list keeps its items', () => {
		const items = render_links([
			['one', 1],
			['two', 2]
		]).match(/<li[^>]*>/g);
		assert.lengthOf(items!, 2);
		for (const item of items!) assert.notInclude(item, 'role');
	});

	const cases: Array<[label: string, hash: string, expected: Array<string>]> = [
		['a fragment', '#one', ['#one']],
		["a field's fragment", '#one.field', ['#one']],
		['a fragment the browser encodes', '#日本語', ['#日本語']],
		['a stray percent sign', '#%', ['#%']],
		['another fragment', '#three', []],
		['no fragment', '', []]
	];
	test.each(cases)('marks the current hash: %s', (_label, hash, expected) => {
		const body = render_links(
			[
				['one', 1],
				['日本語', 1],
				['%', 1]
			],
			hash
		);
		const tags = body.match(/<a[^>]*>/g)!.filter((tag) => /\bselected\b/.test(tag));
		assert.deepEqual(
			tags.map((tag) => / href="([^"]*)"/.exec(tag)![1]),
			expected
		);
	});

	test('after the content, the server renders its links', () => {
		const { body } = render(DocsPageLinksHarness, { props: { before: false } });
		assert.deepEqual(get_nav_hrefs(body), [['#a', '#First', '#Nested', '#Second']]);
	});

	// says so on `docs_links_context`
	test('before the content, the server renders it empty, and any after it', () => {
		const { body } = render(DocsPageLinksHarness, { props: { before: true } });
		assert.deepEqual(get_nav_hrefs(body), [[], []]);
	});
});
