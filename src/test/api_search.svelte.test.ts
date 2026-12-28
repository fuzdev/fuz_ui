import { describe, test, assert } from 'vitest';

import { ApiSearchState } from '#lib/api_search.svelte.ts';
import { Library } from '#lib/library.svelte.ts';

describe('ApiSearchState', () => {
	const search = new ApiSearchState(
		new Library({
			pkg_json: { name: 'pkg', version: '0.0.0', repository: 'https://github.com/fuzdev/pkg' },
			source_json: {
				name: 'pkg',
				version: '0.0.0',
				modules: [
					{
						path: 'z.ts',
						declarations: [
							{ name: 'my_tab', kind: 'variable' },
							{ name: 'tab', kind: 'variable' },
							{ name: 'a_tab', kind: 'variable' },
							{ name: 'tabs', kind: 'variable' }
						]
					}
				]
			}
		} as any)
	);

	const cases: Array<[label: string, query: string, expected: Array<string>]> = [
		['by name with a blank query', ' ', ['a_tab', 'my_tab', 'tab', 'tabs']],
		['best matches first with a query', 'tab', ['tab', 'tabs', 'a_tab', 'my_tab']]
	];
	test.each(cases)('lists the declarations %s', (_label, query, expected) => {
		search.query = query;
		assert.deepEqual(
			search.declarations_filtered.map((d) => d.name),
			expected
		);
	});
});
