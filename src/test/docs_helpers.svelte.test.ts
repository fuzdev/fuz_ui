import { test, assert, describe, beforeEach } from 'vitest';

import {
	docs_slugify,
	to_docs_path_info,
	DocsLinks,
	DOCS_PATH_DEFAULT
} from '#lib/docs_helpers.svelte.ts';

describe('docs_slugify', () => {
	test('preserves case unlike standard slugify', () => {
		assert.strictEqual(docs_slugify('AsyncStatus'), 'AsyncStatus');
		assert.strictEqual(docs_slugify('async_status'), 'async_status');
	});

	test('replaces spaces with hyphens', () => {
		assert.strictEqual(docs_slugify('hello world'), 'hello-world');
	});

	test('collapses multiple hyphens', () => {
		assert.strictEqual(docs_slugify('a---b'), 'a-b');
		assert.strictEqual(docs_slugify('a & b'), 'a-b');
	});

	test('removes invalid characters', () => {
		assert.strictEqual(docs_slugify('hello@world!'), 'helloworld');
		assert.strictEqual(docs_slugify('foo(bar)'), 'foobar');
	});

	test('preserves $, _, and digits', () => {
		assert.strictEqual(docs_slugify('$state_123'), '$state_123');
	});

	test('trims leading and trailing hyphens', () => {
		assert.strictEqual(docs_slugify('-hello-'), 'hello');
		assert.strictEqual(docs_slugify('--hello--'), 'hello');
	});

	test('trims whitespace', () => {
		assert.strictEqual(docs_slugify('  hello  '), 'hello');
	});

	test('handles empty string', () => {
		assert.strictEqual(docs_slugify(''), '');
	});

	test('handles spaces that produce leading/trailing hyphens after cleanup', () => {
		assert.strictEqual(docs_slugify(' @hello@ '), 'hello');
	});
});

describe('to_docs_path_info', () => {
	test('extracts path segment from pathname', () => {
		const result = to_docs_path_info('contextmenu', '/docs/contextmenu');
		assert.strictEqual(result.path_segment, 'contextmenu');
	});

	test('builds correct path with slug', () => {
		const result = to_docs_path_info('contextmenu', '/docs/something');
		assert.ok(result.path.includes('contextmenu'));
	});

	test('detects when path is selected', () => {
		const result = to_docs_path_info('contextmenu', '/docs/contextmenu');
		assert.strictEqual(result.path_is_selected, true);
	});

	test('detects when path is not selected', () => {
		const result = to_docs_path_info('contextmenu', '/docs/other');
		assert.strictEqual(result.path_is_selected, false);
	});

	test('handles custom root_path', () => {
		const result = to_docs_path_info('test', '/custom/test', '/custom');
		assert.strictEqual(result.path_is_selected, true);
	});

	test('handles nested paths', () => {
		const result = to_docs_path_info('nested', '/docs/category/nested');
		assert.strictEqual(result.path_segment, 'nested');
	});
});

describe('DocsLinks', () => {
	const PATHNAME = '/docs/test';

	let docs_links: DocsLinks;

	beforeEach(() => {
		docs_links = new DocsLinks();
	});

	/** Adds a link whose text is its fragment, by default a top one. */
	const add = (id: string, fragment: string, parent_id?: string, pathname = PATHNAME) =>
		docs_links.add(
			{ id, fragment, text: fragment, tag: undefined, depth: parent_id ? 2 : 1, parent_id },
			pathname
		);

	const get_ids = (): Array<string> => docs_links.docs_links.map((l) => l.id);

	test('starts empty, at the default root or its own', () => {
		assert.strictEqual(docs_links.root_path, DOCS_PATH_DEFAULT);
		assert.strictEqual(new DocsLinks('/custom').root_path, '/custom');
		assert.lengthOf(docs_links.docs_links, 0);
		assert.strictEqual(docs_links.fragments_onscreen.size, 0);
	});

	test('add keeps the link by its id', () => {
		docs_links.add(
			{ id: 'a', fragment: 'x', text: 'X', tag: 'h3', depth: 2, parent_id: undefined },
			PATHNAME
		);
		assert.deepEqual(
			{ ...docs_links.links.get('a')! },
			{
				id: 'a',
				fragment: 'x',
				text: 'X',
				tag: 'h3',
				depth: 2,
				order: 0,
				parent_id: undefined
			}
		);
	});

	test('a link added in place of one with its id takes its order', () => {
		add('a', 'x');
		add('b', 'y');
		add('a', 'z');
		assert.deepEqual(get_ids(), ['a', 'b']);
	});

	test('links nest under their parent, in the order first added', () => {
		add('a', 'a');
		add('b', 'b');
		add('a2', 'a2', 'a');
		add('b2', 'b2', 'b');
		add('a3', 'a3', 'a');
		assert.deepEqual(get_ids(), ['a', 'a2', 'a3', 'b', 'b2']);
	});

	test('a link whose parent is missing is left out with its children', () => {
		add('a', 'a');
		add('b', 'b', 'missing');
		add('c', 'c', 'b');
		assert.deepEqual(get_ids(), ['a']);
	});

	test('the returned function removes the link, once', () => {
		add('a', 'a');
		const remove = add('b', 'b');
		add('c', 'c');
		remove();
		remove();
		assert.deepEqual(get_ids(), ['a', 'c']);
	});

	test('a link added in place of one with its id outlives the removal of the first', () => {
		const remove = add('a', 'x');
		add('a', 'y');
		remove();
		assert.deepEqual(
			docs_links.docs_links.map((l) => l.fragment),
			['y']
		);
	});

	test('a link added again on the same page keeps its place, whatever its id', () => {
		const remove = add('a', 'x');
		add('b', 'y');
		remove();
		add('c', 'x');
		assert.deepEqual(get_ids(), ['c', 'b']);
		add('d', 'x', undefined, '/docs/other');
		assert.deepEqual(get_ids(), ['c', 'b', 'd']);
	});

	test('links that share a fragment keep the order they were added in', () => {
		add('a', 'x');
		add('b', 'x');
		add('c', 'x');
		assert.deepEqual(get_ids(), ['a', 'b', 'c']);
	});

	test('a link follows the state its getters read', () => {
		let text = $state.raw('one');
		docs_links.add(
			{
				id: 'a',
				get text() {
					return text;
				},
				get fragment() {
					return text;
				},
				tag: undefined,
				depth: 1,
				parent_id: undefined
			},
			PATHNAME
		);
		assert.strictEqual(docs_links.docs_links[0]!.text, 'one');
		text = 'two';
		assert.strictEqual(docs_links.docs_links[0]!.text, 'two');
		assert.strictEqual(docs_links.docs_links[0]!.fragment, 'two');
	});
});
