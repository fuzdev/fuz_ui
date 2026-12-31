/**
 * Server-render tests for the components of a docs page: `ApiIndex`, `ApiModule`,
 * `ModuleLink`, `DeclarationLink`, `TomeHeader`, `TomeSectionHeader`, and `DocsTertiaryNav`,
 * with the page at different URLs.
 *
 * @module
 */

import { describe, test, assert, beforeEach, vi } from 'vitest';
import { createRawSnippet } from 'svelte';
import { render } from 'svelte/server';

import ApiIndex from '#lib/ApiIndex.svelte';
import ApiModule from '#lib/ApiModule.svelte';
import DeclarationLink from '#lib/DeclarationLink.svelte';
import DocsContent from '#lib/DocsContent.svelte';
import DocsMenu from '#lib/DocsMenu.svelte';
import { DocsLinks } from '#lib/docs_helpers.svelte.ts';
import DocsTertiaryNav from '#lib/DocsTertiaryNav.svelte';
import { Library } from '#lib/library.svelte.ts';
import ModuleLink from '#lib/ModuleLink.svelte';
import TomeHeader from '#lib/TomeHeader.svelte';
import TomeLink from '#lib/TomeLink.svelte';
import TomeSectionHeader from '#lib/TomeSectionHeader.svelte';
import type { Tome } from '#lib/tome.ts';
import DocsPageHarness from './DocsPageHarness.svelte';
import { create_test_tome } from './docs_test_helpers.ts';
import { create_test_library } from './library_test_helpers.ts';

const mock_page = vi.hoisted(() => ({ url: new URL('https://fuz.test/docs') }));
vi.mock('$app/state', () => ({ page: mock_page }));

const mock_paths = vi.hoisted(() => ({ prefix: '' }));
vi.mock('$app/paths', () => ({ resolve: (path: string) => mock_paths.prefix + path }));

beforeEach(() => {
	mock_paths.prefix = '';
	mock_page.url = new URL('https://fuz.test/docs');
});

describe('ApiIndex', () => {
	const library = create_test_library();
	const tome = create_test_tome('api');
	const render_index = (props: { minimal?: boolean; tome?: Tome }, docs_links?: DocsLinks) =>
		render(DocsPageHarness, {
			props: {
				Component: ApiIndex,
				tomes: [props.tome ?? tome],
				props: { library, ...props },
				docs_links
			}
		});
	const TITLE = '<title>API docs - pkg</title>';

	beforeEach(() => {
		mock_page.url = new URL('https://fuz.test/docs/api');
	});

	test('titles the page', () => {
		assert.include(render_index({}).head, TITLE);
	});

	test.each<[pathname: string, root_path: string | undefined, prefix: string, minimal: boolean]>([
		['/docs', undefined, '', true],
		['/docs/', undefined, '', true],
		['/docs/api', undefined, '', false],
		['/docs/api/', undefined, '', false],
		['/guide', '/guide', '', true],
		['/docs', '/guide', '', false],
		['/base/docs', undefined, '/base', true]
	])(
		'is minimal only at the docs root: %s with root %s',
		(pathname, root_path, prefix, minimal) => {
			mock_paths.prefix = prefix;
			mock_page.url = new URL(pathname, 'https://fuz.test');
			const { head } = render_index({}, new DocsLinks(root_path));
			assert.strictEqual(!head.includes('<title>'), minimal);
		}
	);

	test('a `minimal` prop wins over the default', () => {
		mock_page.url = new URL('https://fuz.test/docs');
		assert.include(render_index({ minimal: false }).head, TITLE);
	});

	test('says what it needs outside `Docs`', () => {
		assert.throws(
			() => render(ApiIndex, { props: { library } }).body,
			'`ApiIndex` requires `docs_links_context`, which `Docs` sets'
		);
	});

	test('leaves the title to the page that lists it when minimal', () => {
		assert.notInclude(render_index({ minimal: true }).head, '<title>');
	});

	test('links its own tome when minimal', () => {
		const { body } = render_index({ minimal: true, tome: create_test_tome('reference') });
		assert.match(body, /<a class="tome-link chip" href="\/docs\/reference">/);
		assert.notInclude(body, 'href="/docs/api"');
	});
});

describe('ApiModule', () => {
	test("renders the messages of its module comment's tags as mdz", () => {
		const library = new Library({
			pkg_json: { name: 'pkg', version: '0.0.0', repository: 'https://github.com/fuzdev/pkg' },
			source_json: {
				name: 'pkg',
				version: '0.0.0',
				modules: [
					{ path: 'a.ts', deprecatedMessage: 'use `b.ts`', internalMessage: 'for `b.ts` only' },
					{ path: 'b.ts' }
				]
			}
		} as any);
		const { body } = render(DocsPageHarness, {
			props: {
				Component: ApiModule,
				library,
				props: { module_path: 'a.ts', tome: create_test_tome('api') }
			}
		});
		const text = body.replace(/<!--[^>]*-->/g, '');
		const link = '<a class="module-link chip" href="/docs/api/b.ts">b.ts</a>';
		assert.include(text, `<p>use ${link}</p>`);
		assert.include(text, `<p>for ${link} only</p>`);
	});
});

describe('API links', () => {
	const library = new Library({
		pkg_json: {
			name: 'pkg',
			version: '0.0.0',
			repository: 'https://github.com/fuzdev/pkg',
			homepage: 'https://pkg.test/'
		},
		source_json: {
			name: 'pkg',
			version: '0.0.0',
			modules: [{ path: 'a.ts', declarations: [{ name: 'A', kind: 'class' }] }]
		}
	} as any);
	const get_href = (Component: any, props: Record<string, unknown>): string | undefined =>
		/ href="([^"]*)"/.exec(
			render(DocsPageHarness, { props: { Component, library, props } }).body
		)?.[1];

	test.each(['', '/base', '..'])('go through `resolve`, which answers `%s`', (prefix) => {
		mock_paths.prefix = prefix;
		const api = `${prefix}/docs/api/a.ts`;
		assert.strictEqual(get_href(ModuleLink, { module_path: 'a.ts' }), api);
		assert.strictEqual(get_href(ModuleLink, { module_path: 'a.ts', hash: 'x' }), `${api}#x`);
		assert.strictEqual(get_href(DeclarationLink, { name: 'A' }), `${api}#A`);
		assert.strictEqual(get_href(DeclarationLink, { name: 'A', field: 'b' }), `${api}#A.b`);
		assert.strictEqual(get_href(DeclarationLink, { name: 'A', hash: 'x' }), `${api}#x`);
	});

	test("to the library's own docs leave the base path out", () => {
		mock_paths.prefix = '/base';
		const api = 'https://pkg.test/docs/api/a.ts';
		assert.strictEqual(get_href(ModuleLink, { module_path: 'a.ts', full: true }), api);
		assert.strictEqual(get_href(DeclarationLink, { name: 'A', full: true }), `${api}#A`);
	});
});

describe('TomeHeader', () => {
	for (const pathname of ['/docs/a', '/docs/a/']) {
		test(`is an h1 without a link to itself at ${pathname}`, () => {
			mock_page.url = new URL(pathname, 'https://fuz.test');
			const { body } = render(DocsPageHarness, {
				props: { Component: TomeHeader, tome: create_test_tome('a') }
			});
			assert.match(body, /<h1 class="tome-header[ "]/);
			assert.notInclude(body, 'href="/docs/a"');
		});
	}

	test('is an h2 with a link on another page whose path ends in its slug', () => {
		const { body } = render(DocsPageHarness, {
			props: { Component: TomeHeader, tome: create_test_tome('docs') }
		});
		assert.match(body, /<h2 class="tome-header[ "]/);
		assert.include(body, 'href="/docs/docs"');
	});

	test("keeps a caller's class beside its own", () => {
		const { body } = render(DocsPageHarness, {
			props: { Component: TomeHeader, tome: create_test_tome('a'), props: { class: 'custom' } }
		});
		assert.match(body, /<h2 class="tome-header custom[ "]/);
	});

	test('says what it needs without a tome', () => {
		assert.throws(
			() => render(DocsPageHarness, { props: { Component: TomeHeader } }).body,
			'`TomeHeader` must be inside a `TomeContent`'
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
			'`TomeSectionHeader` must be inside a `TomeSection`'
		);
	});
});

describe('DocsContent', () => {
	test('says what it needs outside `Docs`', () => {
		assert.throws(
			() => render(DocsContent, { props: {} }).body,
			'`DocsContent` requires `tomes_context`, which `Docs` sets'
		);
	});

	test('renders the tomes in order, under the summary of the library', () => {
		const to_tome = (slug: string): Tome =>
			create_test_tome(slug, {
				Component: createRawSnippet(() => ({ render: () => `<i>tome ${slug}</i>` })) as any
			});
		const { body } = render(DocsPageHarness, {
			props: {
				Component: DocsContent,
				library: create_test_library(),
				tomes: [to_tome('b'), to_tome('a')]
			}
		});
		assert.match(body, /library-summary[^]*tome b[^]*tome a/);
	});
});

describe('DocsTertiaryNav', () => {
	const tomes = [create_test_tome('a', { related_tomes: ['b'] }), create_test_tome('b')];
	const render_nav = () =>
		render(DocsPageHarness, {
			props: {
				Component: DocsTertiaryNav,
				tomes,
				props: { tomes }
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

describe('a docs root other than `/docs`', () => {
	const tomes = [create_test_tome('a', { related_tomes: ['b'] }), create_test_tome('b')];
	const render_at_root = (Component: any, props: Record<string, unknown>): string => {
		mock_page.url = new URL('https://fuz.test/guide/a');
		return render(DocsPageHarness, {
			props: {
				Component,
				tomes,
				props,
				docs_links: new DocsLinks('/guide'),
				library: create_test_library('/guide/api')
			}
		}).body;
	};

	const cases: Array<[name: string, Component: any, props: Record<string, unknown>, href: string]> =
		[
			['TomeLink', TomeLink, { slug: 'b' }, '/guide/b'],
			['DocsMenu', DocsMenu, { tomes }, '/guide/b'],
			['DocsTertiaryNav', DocsTertiaryNav, { tomes }, '/guide/b'],
			['ModuleLink', ModuleLink, { module_path: 'z.ts' }, '/guide/api/z.ts']
		];
	test.each(cases)('is followed by %s', (_name, Component, props, href) => {
		const body = render_at_root(Component, props);
		assert.include(body, `href="${href}"`);
		assert.notInclude(body, 'href="/docs');
	});

	test('is where `DocsMenu` finds the current tome', () => {
		assert.match(render_at_root(DocsMenu, { tomes }), /href="\/guide\/a"[^>]*aria-current="page"/);
	});

	test('is where `DocsMenu` finds the tome that the current page is below', () => {
		mock_page.url = new URL('https://fuz.test/guide/a/b.ts');
		const { body } = render(DocsPageHarness, {
			props: { Component: DocsMenu, tomes, props: { tomes }, docs_links: new DocsLinks('/guide') }
		});
		assert.match(
			body,
			/class="selected menuitem" href="\/guide\/a"|href="\/guide\/a"[^>]*class="selected menuitem"/
		);
		assert.strictEqual(body.split('selected').length, 2);
		assert.notInclude(body, 'aria-current');
	});

	test('can be the root of the site', () => {
		const { body } = render(DocsPageHarness, {
			props: { Component: DocsMenu, tomes, props: { tomes }, docs_links: new DocsLinks('/') }
		});
		assert.include(body, 'href="/b"');
	});

	test("gives way to `TomeLink`'s `docs_path`", () => {
		const body = render_at_root(TomeLink, { slug: 'b', docs_path: '/other' });
		assert.include(body, 'href="/other/b"');
	});
});
