/**
 * Server-render tests for `Docs` — the browser's title at each URL, the `layout` prop's class
 * on its shell,
 * the rule that class carries (from the compiler's CSS output, which
 * `render` omits), and the nested mode, which renders no shell of its own.
 *
 * @module
 */

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { beforeEach, describe, test, assert, vi } from 'vitest';
import { createRawSnippet } from 'svelte';
import { compile } from 'svelte/compiler';
import { render } from 'svelte/server';

import { create_test_tome } from './docs_test_helpers.ts';
import DocsHarness from './DocsHarness.svelte';
import DocsTitleHarness from './DocsTitleHarness.svelte';

// `Docs` and its breadcrumb read the page's URL
const mock_page = vi.hoisted(() => ({ url: new URL('https://fuz.test/docs') }));
vi.mock('$app/state', () => ({ page: mock_page }));

beforeEach(() => {
	mock_page.url = new URL('https://fuz.test/docs');
});

const docs_path = fileURLToPath(new URL('../lib/Docs.svelte', import.meta.url));

const children = createRawSnippet(() => ({ render: () => '<p>page</p>' }));

/** The class tokens of the first element carrying `class_name`. */
const get_classes = (html: string, class_name: string): Array<string> => {
	for (const match of html.matchAll(/\sclass="([^"]*)"/g)) {
		const classes = match[1]!.split(/\s+/);
		if (classes.includes(class_name)) return classes;
	}
	throw new Error(`expected an element with class ${class_name}`);
};

describe('Docs layout', () => {
	test('centered by default', () => {
		const { body } = render(DocsHarness, { props: { tomes: [], children } });
		assert.include(get_classes(body, 'docs-shell'), 'docs-shell-centered');
	});

	test('flush drops the centered class', () => {
		const { body } = render(DocsHarness, { props: { tomes: [], layout: 'flush', children } });
		assert.notInclude(get_classes(body, 'docs-shell'), 'docs-shell-centered');
	});

	test('nested renders no shell of its own', () => {
		const { body } = render(DocsHarness, { props: { tomes: [], nested: true, children } });
		assert.notInclude(body, 'docs-shell');
		assert.include(get_classes(body, 'docs'), 'nested');
		assert.include(body, '<p>page</p>');
	});

	test('the centered class sets `--sidebar_left` and nothing else does', () => {
		const { css } = compile(readFileSync(docs_path, 'utf-8'), {
			filename: docs_path,
			generate: 'server'
		});
		assert.ok(css);
		const code = css.code.replace(/\/\*[\s\S]*?\*\//g, '');
		const rules = Array.from(code.matchAll(/([^{}]+)\{[^{}]*--sidebar_left:([^;}]+)/g), (m) => [
			m[1]!.trim(),
			m[2]!.replace(/\s+/g, ' ').trim()
		]);
		// the page is centered in the viewport, so the menu ends where it starts
		assert.deepEqual(rules, [
			[
				'.docs-shell.app-shell.docs-shell-centered',
				'max( 0px, calc((100% - var(--docs_content_max_width)) / 2 - var(--sidebar_width)) )'
			]
		]);
	});
});

describe('Docs title', () => {
	const render_title = (pathname: string, props: Record<string, unknown> = {}): Array<string> => {
		mock_page.url = new URL(pathname, 'https://fuz.test');
		const { head } = render(DocsTitleHarness, {
			props: {
				tomes: [create_test_tome('a', { title: 'A' }), create_test_tome('ab')],
				page_titles: { '/docs/own': 'mine' },
				...props
			}
		});
		return Array.from(head.matchAll(/<title>(.*?)<\/title>/g), (m) => m[1]!);
	};

	const cases: Array<[pathname: string, expected: string]> = [
		['/docs', 'docs - pkg'],
		['/docs/', 'docs - pkg'],
		['/docs/a', 'A - pkg'],
		['/docs/a/', 'A - pkg'],
		['/docs/a/b', 'A - pkg'],
		['/docs/ab', 'ab - pkg'],
		['/docs/unknown', 'docs - pkg'],
		['/docs/own', 'mine']
	];
	for (const nested of [false, true]) {
		test.each(cases)(`at %s it's %s, with \`nested\` ${nested}`, (pathname, expected) => {
			assert.deepEqual(render_title(pathname, { nested }), [expected]);
		});
	}

	test('is the outer one with another `Docs` in the page', () => {
		assert.deepEqual(render_title('/docs/a', { inner: true }), ['A - pkg']);
	});
});
