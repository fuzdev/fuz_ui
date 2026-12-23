import { describe, test, assert, vi } from 'vitest';
import { render } from 'svelte/server';

import ApiDeclarationList from '#lib/ApiDeclarationList.svelte';
import { Library } from '#lib/library.svelte.ts';
import DocsPageHarness from './DocsPageHarness.svelte';

vi.mock('$app/state', () => ({ page: { url: new URL('https://fuz.test/docs/api') } }));
vi.mock('$app/paths', () => ({ resolve: (path: string) => path }));

describe('ApiDeclarationList', () => {
	test.each(['plain', '$dollar', '_private_', 'naïve', '日本語'])(
		'the url of `%s` targets its heading',
		(name) => {
			const library = new Library({
				pkg_json: { name: 'pkg', version: '0.0.0', repository: 'https://github.com/fuzdev/pkg' },
				source_json: {
					name: 'pkg',
					version: '0.0.0',
					modules: [{ path: 'a.ts', declarations: [{ name, kind: 'variable' }] }]
				}
			} as any);
			const { declarations } = library;
			assert.lengthOf(declarations, 1);
			const fragment = declarations[0]!.url_api.split('#')[1]!;
			assert.strictEqual(fragment, name);
			const { body } = render(DocsPageHarness, {
				props: { Component: ApiDeclarationList, props: { declarations }, library }
			});
			assert.include(body, `id="${fragment}"`);
			assert.include(body, `href="#${fragment}"`);
		}
	);
});
