import { describe, test, assert } from 'vitest';

import { parse_library_api_path } from '#lib/library.svelte.ts';
import { create_test_library } from './library_test_helpers.ts';

describe('parse_library_api_path', () => {
	const cases: Array<[value: string, expected: string]> = [
		['/a', '/a'],
		['a', '/a'],
		['/a/', '/a'],
		['/a/b/', '/a/b'],
		['/', ''],
		['', '']
	];
	for (const [value, expected] of cases) {
		test(`${JSON.stringify(value)} gives ${JSON.stringify(expected)}`, () => {
			assert.strictEqual(parse_library_api_path(value), expected);
		});
	}
});

describe('Library.api_path', () => {
	const cases: Array<[api_path: string | undefined, url_api: string]> = [
		[undefined, '/docs/api/z.ts'],
		['/guide/api', '/guide/api/z.ts'],
		['/docs/api/pkg/', '/docs/api/pkg/z.ts'],
		['/', '/z.ts']
	];
	for (const [api_path, url_api] of cases) {
		test(`${api_path} puts a module at ${url_api}`, () => {
			assert.strictEqual(create_test_library(api_path).modules[0]!.url_api, url_api);
		});
	}
});
