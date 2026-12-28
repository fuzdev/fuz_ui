import { describe, test, assert, vi } from 'vitest';
import { render } from 'svelte/server';

import { DocsLinks } from '#lib/docs_helpers.svelte.ts';
import DocsPageLinks from '#lib/DocsPageLinks.svelte';
import DocsPageHarness from './DocsPageHarness.svelte';

vi.mock('$app/state', () => ({ page: { url: new URL('https://fuz.test/docs/a') } }));

describe('DocsPageLinks', () => {
	test('its list keeps its items', () => {
		const docs_links = new DocsLinks();
		docs_links.add('one', 'One', '/docs/a');
		docs_links.add('two', 'Two', '/docs/a', undefined, 2);
		const { body } = render(DocsPageHarness, { props: { Component: DocsPageLinks, docs_links } });
		const items = body.match(/<li[^>]*>/g);
		assert.lengthOf(items!, 2);
		for (const item of items!) assert.notInclude(item, 'role');
	});
});
