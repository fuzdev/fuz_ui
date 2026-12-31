// @vitest-environment jsdom

/**
 * Tests that a component used outside what it needs throws an error naming itself, and not a
 * component or helper it renders with.
 *
 * @module
 */

import { describe, test, assert, vi } from 'vitest';
import { createRawSnippet, flushSync } from 'svelte';

import ContextmenuTextEntry from '#lib/ContextmenuTextEntry.svelte';
import ContextmenuToggleEntry from '#lib/ContextmenuToggleEntry.svelte';
import DocsPageLinks from '#lib/DocsPageLinks.svelte';
import TomeLink from '#lib/TomeLink.svelte';
import { mount_component } from './test_helpers.ts';

vi.mock('$app/state', () => ({ page: { url: new URL('https://fuz.test/docs') } }));
vi.mock('$app/paths', () => ({ resolve: (path: string) => path }));

const children = createRawSnippet(() => ({ render: () => '<b>content</b>' }));

const cases: Array<[Component: any, props: Record<string, unknown>, message: string]> = [
	[
		ContextmenuTextEntry,
		{ label: 'a', run: () => {} },
		'`ContextmenuTextEntry` requires `contextmenu_context`, which `ContextmenuRoot` sets'
	],
	[
		ContextmenuToggleEntry,
		{ label: 'a', enabled: false },
		'`ContextmenuToggleEntry` requires `contextmenu_context`, which `ContextmenuRoot` sets'
	],
	[TomeLink, { slug: 'a', children }, '`TomeLink` requires `tomes_context`, which `Docs` sets'],
	[
		DocsPageLinks,
		{},
		'`DocsPageLinks` requires `docs_links_context`, which `Docs` sets; outside `Docs`, set it in your layout'
	]
];

describe('misuse errors', () => {
	for (const [Component, props, message] of cases) {
		test(message, () => {
			assert.throws(() => {
				mount_component(Component, props);
				flushSync();
			}, message);
		});
	}
});
