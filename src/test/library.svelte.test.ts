import { describe, test, assert } from 'vitest';

import { parse_library_url_prefix } from '#lib/library.svelte.ts';
import { create_test_library } from './library_test_helpers.ts';

describe('parse_library_url_prefix', () => {
	const cases: Array<[value: unknown, expected: string]> = [
		['/a', '/a'],
		['a', '/a'],
		['/a/', '/a'],
		['/a/b/', '/a/b'],
		['/', ''],
		['', ''],
		[undefined, ''],
		[1, '']
	];
	for (const [value, expected] of cases) {
		test(`${JSON.stringify(value)} gives ${JSON.stringify(expected)}`, () => {
			assert.strictEqual(parse_library_url_prefix(value), expected);
		});
	}
});

describe('Library.url_prefix', () => {
	test("a root prefix adds no segment to a module's url", () => {
		const library = create_test_library('/');
		assert.strictEqual(library.modules[0]!.url_api, '/docs/api/z.ts');
	});
});
