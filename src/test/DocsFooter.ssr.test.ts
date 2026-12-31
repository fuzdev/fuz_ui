import { test, assert } from 'vitest';
import { createRawSnippet } from 'svelte';
import { render } from 'svelte/server';

import DocsFooter from '#lib/DocsFooter.svelte';

const get_link = (props: Record<string, unknown>): string =>
	/<a [^>]*>/.exec(
		render(DocsFooter, { props: { repo_url: 'https://fuz.test/repo', ...props } }).body
	)![0];

test('the logo link is described and not named, so the logo names it', () => {
	for (const props of [{}, { logo: createRawSnippet(() => ({ render: () => '<b>Forge</b>' })) }]) {
		const link = get_link(props);
		assert.include(link, 'aria-description="source code"');
		assert.notInclude(link, 'aria-label');
		assert.notInclude(link, 'title=');
	}
});
