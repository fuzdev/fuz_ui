/**
 * Server-render tests for the components of a docs page: `ApiIndex`, `TomeHeader`,
 * `TomeSectionHeader`, and `DocsTertiaryNav`, with the page at different URLs.
 *
 * @module
 */

import { describe, test, assert, beforeEach, vi } from 'vitest';
import { render } from 'svelte/server';

import ApiIndex from '#lib/ApiIndex.svelte';
import DocsTertiaryNav from '#lib/DocsTertiaryNav.svelte';
import TomeHeader from '#lib/TomeHeader.svelte';
import TomeSectionHeader from '#lib/TomeSectionHeader.svelte';
import type { Tome } from '#lib/tome.ts';
import DocsPageHarness from './DocsPageHarness.svelte';
import { create_test_library } from './library_test_helpers.ts';

const mock_page = vi.hoisted(() => ({ url: new URL('https://fuz.test/docs') }));
vi.mock('$app/state', () => ({ page: mock_page }));

const mock_paths = vi.hoisted(() => ({ prefix: '' }));
vi.mock('$app/paths', () => ({ resolve: (path: string) => mock_paths.prefix + path }));

beforeEach(() => {
	mock_paths.prefix = '';
	mock_page.url = new URL('https://fuz.test/docs');
});

const create_tome = (slug: string, partial: Partial<Tome> = {}): Tome => ({
	slug,
	category: 'guide',
	Component: undefined as any,
	related_tomes: [],
	related_modules: [],
	related_declarations: [],
	...partial
});

describe('ApiIndex', () => {
	const library = create_test_library();
	const tome = create_tome('api');
	const render_index = (props: { minimal?: boolean; tome?: Tome }) =>
		render(DocsPageHarness, {
			props: { Component: ApiIndex, tomes: [props.tome ?? tome], props: { library, ...props } }
		});

	test('titles the page', () => {
		assert.include(render_index({}).head, '<title>API docs - pkg</title>');
	});

	test('leaves the title to the page that lists it when minimal', () => {
		assert.notInclude(render_index({ minimal: true }).head, '<title>');
	});

	test('links its own tome when minimal', () => {
		const { body } = render_index({ minimal: true, tome: create_tome('reference') });
		assert.match(body, /<a class="tome-link chip" href="\/docs\/reference">/);
		assert.notInclude(body, 'href="/docs/api"');
	});
});

describe('TomeHeader', () => {
	for (const pathname of ['/docs/a', '/docs/a/']) {
		test(`is an h1 without a link to itself at ${pathname}`, () => {
			mock_page.url = new URL(pathname, 'https://fuz.test');
			const { body } = render(DocsPageHarness, {
				props: { Component: TomeHeader, tome: create_tome('a') }
			});
			assert.match(body, /<h1 class="tome-header[ "]/);
			assert.notInclude(body, 'href="/docs/a"');
		});
	}

	test("keeps a caller's class beside its own", () => {
		const { body } = render(DocsPageHarness, {
			props: { Component: TomeHeader, tome: create_tome('a'), props: { class: 'custom' } }
		});
		assert.match(body, /<h2 class="tome-header custom[ "]/);
	});

	test('says what it needs without a tome', () => {
		assert.throws(
			() => render(DocsPageHarness, { props: { Component: TomeHeader } }).body,
			'TomeHeader expects a tome in context'
		);
	});
});

describe('TomeSectionHeader', () => {
	test('says what it needs outside a section', () => {
		assert.throws(
			() =>
				render(DocsPageHarness, {
					props: { Component: TomeSectionHeader, props: { text: 'a' } }
				}).body,
			'TomeSectionHeader must be a child of TomeSection'
		);
	});
});

describe('DocsTertiaryNav', () => {
	const tomes = [create_tome('a', { related_tomes: ['b'] }), create_tome('b')];
	const render_nav = () =>
		render(DocsPageHarness, {
			props: {
				Component: DocsTertiaryNav,
				tomes,
				props: { tomes, tomes_by_slug: new Map(tomes.map((t) => [t.slug, t])) }
			}
		}).body;

	for (const pathname of ['/docs/a', '/docs/a/']) {
		test(`links the related tomes at ${pathname}`, () => {
			mock_page.url = new URL(pathname, 'https://fuz.test');
			assert.include(render_nav(), 'href="/docs/b"');
		});
	}

	// as SvelteKit's `resolve` answers in a server render with its default `paths.relative`
	test('links the related tomes when paths resolve relative to the page', () => {
		mock_page.url = new URL('https://fuz.test/docs/a');
		mock_paths.prefix = '..';
		assert.include(render_nav(), 'href="../docs/b"');
	});

	test('links none at another page', () => {
		assert.notInclude(render_nav(), 'href="/docs/b"');
	});
});
