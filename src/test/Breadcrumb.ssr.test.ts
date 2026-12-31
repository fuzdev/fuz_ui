import { describe, test, assert, beforeEach, vi } from 'vitest';
import { render } from 'svelte/server';

import Breadcrumb from '#lib/Breadcrumb.svelte';

const page = vi.hoisted(() => ({ url: new URL('https://fuz.test/docs/a') }));
vi.mock('$app/state', () => ({ page }));

const paths = vi.hoisted(() => ({ prefix: '' }));
vi.mock('$app/paths', () => ({ resolve: (path: string) => paths.prefix + path }));

beforeEach(() => {
	paths.prefix = '';
});

/** The `href`s of the links with `pattern` in their tag. */
const render_links = (
	pattern: RegExp,
	props: Record<string, unknown> = {},
	pathname = '/docs/a'
): Array<string> => {
	page.url = new URL(pathname, 'https://fuz.test');
	const tags = render(Breadcrumb, { props }).body.match(/<a[^>]*>/g) ?? [];
	return tags.filter((tag) => pattern.test(tag)).map((tag) => / href="([^"]*)"/.exec(tag)![1]!);
};

const CURRENT = / aria-current="page"/;
const SELECTED = / class="[^"]*\bselected\b/;

describe('Breadcrumb', () => {
	test.each<[label: string, props: Record<string, unknown>, pathname: string, href: string]>([
		['a page', {}, '/docs/a', '/docs/a'],
		['a page with a trailing slash', {}, '/docs/a/', '/docs/a'],
		['the root', {}, '/', '/'],
		['a `root_path`', { root_path: '/docs', selected_path: '/docs' }, '/docs', '/docs'],
		['a `selected_path`', { path: '/docs/a/b', selected_path: '/docs/a' }, '/docs/a', '/docs/a']
	])("marks the current page's link: %s", (_label, props, pathname, href) => {
		assert.deepEqual(render_links(CURRENT, props, pathname), [href]);
		assert.include(render_links(SELECTED, props, pathname), href);
	});

	// as SvelteKit's `resolve` answers in a server render, by its `paths.relative`
	test.each<[label: string, prefix: string, pathname: string, base: string]>([
		['at the root', '..', '/docs/a', ''],
		['under a base path', '/base', '/base/docs/a', '/base'],
		['under a base path, relative to the page', '..', '/base/docs/a', '/base'],
		['under a base path at its root', '.', '/base/', '/base']
	])('links from the root down to the page: %s', (_label, prefix, pathname, base) => {
		paths.prefix = prefix;
		const pieces = pathname === '/base/' ? [] : [`${base}/docs`, `${base}/docs/a`];
		assert.deepEqual(render_links(/ href=/, {}, pathname), [`${base}/`, ...pieces]);
		assert.deepEqual(render_links(CURRENT, {}, pathname), [pieces.at(-1) ?? `${base}/`]);
	});

	test('marks no link of another page', () => {
		assert.deepEqual(render_links(SELECTED, { path: '/repos/x' }), ['/repos/x']);
		assert.isEmpty(render_links(CURRENT, { path: '/repos/x' }));
		assert.isEmpty(render_links(CURRENT, { selected_path: '/docs' }));
	});

	test('marks none with a null `selected_path`', () => {
		assert.isEmpty(render_links(CURRENT, { selected_path: null }));
	});

	test('is a `nav` named by the texts, or by the caller', () => {
		const render_tag = (props: Record<string, unknown>): string => {
			const { body } = render(Breadcrumb, { props });
			assert.lengthOf(body.match(/<nav/g)!, 1);
			return /<nav[^>]*>/.exec(body)![0];
		};
		assert.include(render_tag({}), 'aria-label="breadcrumb"');
		assert.include(render_tag({ 'aria-label': undefined }), 'aria-label="breadcrumb"');
		const named = render_tag({ 'aria-label': 'you are here' });
		assert.include(named, 'aria-label="you are here"');
		assert.notInclude(named, 'aria-label="breadcrumb"');
	});

	test('its separators are hidden from assistive technology', () => {
		const { body } = render(Breadcrumb, { props: {} });
		const separators = body.match(/<span class="separator[^>]*>/g)!;
		assert.lengthOf(separators, 2);
		for (const tag of separators) assert.include(tag, 'aria-hidden="true"');
	});
});
