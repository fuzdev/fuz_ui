import { describe, test, assert } from 'vitest';

import { ApiSearchState, DeclarationSearchState } from '#lib/api_search.svelte.ts';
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
							{ name: 'tabs', kind: 'variable' },
							{ name: 'to_anchored_block', kind: 'function' }
						]
					}
				]
			}
		} as any)
	);

	const cases: Array<[label: string, query: string, expected: Array<string>]> = [
		['by name with a blank query', ' ', ['a_tab', 'my_tab', 'tab', 'tabs', 'to_anchored_block']],
		['best matches first with a query', 'tab', ['tab', 'tabs', 'a_tab', 'my_tab']],
		['whose letters are apart when none contains the query', 'tancb', ['to_anchored_block']],
		['whose letters are apart when none contains every term', 'tab fnc', ['to_anchored_block']]
	];
	test.each(cases)('lists the declarations %s', (_label, query, expected) => {
		search.query = query;
		assert.deepEqual(
			search.declarations_filtered.map((d) => d.name),
			expected
		);
	});
});

describe('DeclarationSearchState', () => {
	const library = new Library({
		pkg_json: { name: 'pkg', version: '0.0.0', repository: 'https://github.com/fuzdev/pkg' },
		source_json: {
			name: 'pkg',
			version: '0.0.0',
			modules: [
				{
					path: 'tab_helpers.ts',
					declarations: [
						{ name: 'to_tab', kind: 'function' },
						{ name: 'TABS', kind: 'variable' },
						{ name: 'other', kind: 'function' }
					]
				}
			]
		}
	} as any);
	const search = new DeclarationSearchState(library.modules[0]!.declarations);

	const cases: Array<[label: string, query: string, expected: Array<string>]> = [
		['every one with a blank query, by name', ' ', ['other', 'TABS', 'to_tab']],
		["a name, and not the module's path", 'tab', ['TABS', 'to_tab']],
		["nothing for a query only the module's path contains", 'helpers', []],
		['a kind', 'function', ['other', 'to_tab']],
		['every term', 'tab func', ['to_tab']],
		['no letters that are apart', 'totb', []]
	];
	test.each(cases)('finds %s', (_label, query, expected) => {
		search.query = query;
		assert.deepEqual(
			search.declarations_filtered.map((d) => d.name),
			expected
		);
	});
});
