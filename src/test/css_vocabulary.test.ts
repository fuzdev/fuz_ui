import { describe, test, assert } from 'vitest';

import {
	create_css_vocabulary,
	css_vocabulary_fuz_css,
	to_css_custom_property_roles
} from '#lib/css_vocabulary.ts';

describe('create_css_vocabulary', () => {
	const vocabulary = create_css_vocabulary(['--a', '--both'], ['--b', '--both']);

	test('classifies tokens, shared hooks, and own names', () => {
		assert.strictEqual(vocabulary('--a'), 'token');
		assert.strictEqual(vocabulary('--b'), 'shared_hook');
		assert.strictEqual(vocabulary('--c'), null);
	});

	test('a name in both reads as a shared hook', () => {
		assert.strictEqual(vocabulary('--both'), 'shared_hook');
	});
});

describe('css_vocabulary_fuz_css', () => {
	test("reads fuz_css's catalogs, names prefixed with `--`", () => {
		assert.strictEqual(css_vocabulary_fuz_css('--space_md'), 'token');
		assert.strictEqual(css_vocabulary_fuz_css('--shadow_color'), 'shared_hook');
		assert.strictEqual(css_vocabulary_fuz_css('--font_size'), 'shared_hook');
		assert.strictEqual(css_vocabulary_fuz_css('space_md'), null);
		assert.strictEqual(css_vocabulary_fuz_css('--card_width'), null);
	});
});

describe('to_css_custom_property_roles', () => {
	const vocabulary = create_css_vocabulary(['--token'], ['--shared']);
	const documented_token = { name: '--token', sourceLine: 1, documented: true };
	const shared = { name: '--shared', fallback: '1px', sourceLine: 2 };
	const token = { name: '--token', sourceLine: 3 };
	const local_token = { name: '--token', sourceLine: 4, setLocally: true };
	const own_bare = { name: '--own_bare', sourceLine: 5 };
	const own_fallback = { name: '--own_fallback', fallback: '0', sourceLine: 6 };
	const own_nested = { name: '--own_nested', sourceLine: 7, nestedInFallback: true };
	const own_not_inherited = {
		name: '--own_not_inherited',
		sourceLine: 8,
		registered: true,
		notInherited: true
	};
	const own_local = { name: '--own_local', fallback: '0', sourceLine: 9, setLocally: true };
	const properties = [
		documented_token,
		shared,
		token,
		local_token,
		own_bare,
		own_fallback,
		own_nested,
		own_not_inherited,
		own_local
	];

	test('sorts each entry into exactly one role, in wire order', () => {
		assert.deepEqual(to_css_custom_property_roles(properties, vocabulary), {
			hooks: [documented_token, own_bare, own_fallback],
			shared_hooks: [shared],
			local: [local_token, own_local],
			tokens: [token],
			reads: [own_nested, own_not_inherited]
		});
	});

	test("with no vocabulary, svelte-docinfo's split, bare reads not hooks", () => {
		assert.deepEqual(to_css_custom_property_roles(properties, null), {
			hooks: [documented_token, shared, own_fallback],
			shared_hooks: [],
			local: [local_token, own_local],
			tokens: [],
			reads: [token, own_bare, own_nested, own_not_inherited]
		});
	});
});
