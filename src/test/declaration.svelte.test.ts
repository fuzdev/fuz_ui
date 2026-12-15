import { test, assert, describe } from 'vitest';
import type { DeclarationJsonInput, TypeJson } from 'svelte-docinfo/types.js';
import { typeJsonToText } from 'svelte-docinfo/declaration-helpers.js';

import { Declaration } from '#lib/declaration.svelte.ts';
import type { Module } from '#lib/module.svelte.ts';
import { create_css_vocabulary } from '#lib/css_vocabulary.ts';

// The fields under test read only `declaration_json` and `name`, so a bare
// module stub suffices; the loose input cast mirrors the runtime's untyped
// kind-specific field access.
const create_declaration = (json: Record<string, unknown>): Declaration =>
	new Declaration({} as unknown as Module, json as unknown as DeclarationJsonInput);

describe('type_info_expanded', () => {
	test('strips the self-alias from a union root so the members expand', () => {
		const type_info: TypeJson = {
			kind: 'union',
			alias: 'E',
			members: [
				{ kind: 'literal', value: 'a', text: '"a"' },
				{ kind: 'literal', value: 'b', text: '"b"' }
			]
		};
		const declaration = create_declaration({ name: 'E', kind: 'type', typeInfo: type_info });
		const expanded = declaration.type_info_expanded;
		assert.ok(expanded);
		assert(expanded.kind === 'union');
		assert.strictEqual(expanded.alias, undefined);
		assert.strictEqual(expanded.members, type_info.members);
		// the strip is what makes the members render instead of the circular name
		assert.strictEqual(typeJsonToText(expanded), '"a" | "b"');
		assert.strictEqual(typeJsonToText(type_info), 'E');
	});

	test('strips the self-alias from an intersection root', () => {
		const type_info: TypeJson = {
			kind: 'intersection',
			alias: 'Branded',
			members: [
				{ kind: 'intrinsic', text: 'string' },
				{ kind: 'reference', name: 'Brand' }
			]
		};
		const declaration = create_declaration({ name: 'Branded', kind: 'type', typeInfo: type_info });
		const expanded = declaration.type_info_expanded;
		assert.ok(expanded);
		assert(expanded.kind === 'intersection');
		assert.strictEqual(expanded.alias, undefined);
	});

	test('does not mutate the underlying tree', () => {
		const type_info: TypeJson = {
			kind: 'union',
			alias: 'E',
			members: [{ kind: 'intrinsic', text: 'null' }]
		};
		const declaration = create_declaration({ name: 'E', kind: 'type', typeInfo: type_info });
		declaration.type_info_expanded;
		assert.strictEqual(type_info.alias, 'E');
	});

	test('a union aliased to a different name passes through unchanged', () => {
		const type_info: TypeJson = {
			kind: 'union',
			alias: 'Other',
			members: [{ kind: 'intrinsic', text: 'null' }]
		};
		const declaration = create_declaration({ name: 'E', kind: 'type', typeInfo: type_info });
		assert.strictEqual(declaration.type_info_expanded, type_info);
	});

	test('a non-composite root passes through unchanged', () => {
		const type_info: TypeJson = { kind: 'reference', name: 'Tome' };
		const declaration = create_declaration({ name: 'E', kind: 'type', typeInfo: type_info });
		assert.strictEqual(declaration.type_info_expanded, type_info);
	});

	test('absent type_info stays absent', () => {
		const declaration = create_declaration({ name: 'E', kind: 'type' });
		assert.strictEqual(declaration.type_info_expanded, undefined);
	});
});

describe('is_internal', () => {
	test('a bare `@internal` (empty message) still marks the declaration', () => {
		const declaration = create_declaration({ name: 'a', kind: 'variable', internalMessage: '' });
		assert.strictEqual(declaration.is_internal, true);
		assert.strictEqual(declaration.internal_message, '');
	});

	test('absent internalMessage means not internal', () => {
		const declaration = create_declaration({ name: 'a', kind: 'variable' });
		assert.strictEqual(declaration.is_internal, false);
	});
});

describe('merged_value', () => {
	test('absent on the wire (stripped default) reads as undefined', () => {
		const declaration = create_declaration({ name: 'A', kind: 'type' });
		assert.strictEqual(declaration.merged_value, undefined);
	});
});

describe('css_custom_properties', () => {
	test('absent on the wire (stripped default) reads as undefined', () => {
		const declaration = create_declaration({ name: 'A', kind: 'component' });
		assert.strictEqual(declaration.css_custom_properties, undefined);
	});

	test('an empty array reads as empty', () => {
		const declaration = create_declaration({
			name: 'A',
			kind: 'component',
			cssCustomProperties: []
		});
		assert.deepEqual(declaration.css_custom_properties, []);
	});

	test('reads the entries in wire order', () => {
		const css_custom_properties = [
			{
				name: '--a_color',
				description: 'the color',
				syntax: '<color>',
				fallback: 'red',
				default: 'red',
				sourceLine: 3,
				documented: true
			},
			{ name: '--b', fallback: 'var(--c, 1px)', sourceLine: 9 }
		];
		const declaration = create_declaration({
			name: 'A',
			kind: 'component',
			cssCustomProperties: css_custom_properties
		});
		assert.strictEqual(declaration.css_custom_properties, css_custom_properties);
	});
});

describe('to_css_custom_property_roles', () => {
	const documented = { name: '--a', sourceLine: 1, documented: true };
	const documented_local = { name: '--b', sourceLine: 2, documented: true, setLocally: true };
	const documented_nested = {
		name: '--c',
		sourceLine: 3,
		documented: true,
		nestedInFallback: true
	};
	const with_fallback = { name: '--d', fallback: '1px', sourceLine: 4 };
	const with_empty_fallback = { name: '--e', fallback: '', sourceLine: 5 };
	const registered = { name: '--f', syntax: '<color>', sourceLine: 6, registered: true };
	// a syntax with no registration no longer marks a hook (svelte-docinfo 0.23.0)
	const syntax_only = { name: '--k', syntax: '<color>', sourceLine: 11 };
	const not_inherited = {
		name: '--l',
		fallback: '4px',
		sourceLine: 12,
		registered: true,
		notInherited: true
	};
	const bare = { name: '--g', sourceLine: 7 };
	const nested = { name: '--h', fallback: '2px', sourceLine: 8, nestedInFallback: true };
	const local = { name: '--i', fallback: '3px', sourceLine: 9, setLocally: true };
	const local_nested = {
		name: '--j',
		sourceLine: 10,
		setLocally: true,
		nestedInFallback: true
	};
	const css_custom_properties = [
		documented,
		documented_local,
		documented_nested,
		with_fallback,
		with_empty_fallback,
		registered,
		bare,
		nested,
		local,
		local_nested,
		syntax_only,
		not_inherited
	];
	const declaration = create_declaration({
		name: 'A',
		kind: 'component',
		cssCustomProperties: css_custom_properties
	});

	// with no vocabulary, svelte-docinfo's split
	const roles = declaration.to_css_custom_property_roles(null);

	test('the hooks are the documented entries and the likely ones, in wire order', () => {
		assert.deepEqual(roles.hooks, [
			documented,
			documented_local,
			documented_nested,
			with_fallback,
			with_empty_fallback,
			registered
		]);
	});

	test('the local properties are the undocumented ones the component sets', () => {
		assert.deepEqual(roles.local, [local, local_nested]);
	});

	test('the reads are the rest: bare, nested, unregistered, and not-inherited reads', () => {
		assert.deepEqual(roles.reads, [bare, nested, syntax_only, not_inherited]);
	});

	test('every entry is in exactly one of the three', () => {
		const { hooks, shared_hooks, local, tokens, reads } = roles;
		assert.deepEqual(shared_hooks, []);
		assert.deepEqual(tokens, []);
		const all = [...hooks, ...local, ...reads];
		assert.strictEqual(all.length, css_custom_properties.length);
		assert.sameMembers(all, css_custom_properties);
	});

	test('absent on the wire, each is empty', () => {
		const none = create_declaration({ name: 'A', kind: 'component' });
		assert.deepEqual(none.to_css_custom_property_roles(null), {
			hooks: [],
			shared_hooks: [],
			local: [],
			tokens: [],
			reads: []
		});
	});

	test('has_field matches the hooks only, the entries that render with an anchor', () => {
		assert.ok(declaration.has_field('--a', null));
		assert.ok(declaration.has_field('--d', null));
		assert.ok(!declaration.has_field('--g', null));
		assert.ok(!declaration.has_field('--h', null));
		assert.ok(!declaration.has_field('--i', null));
		assert.ok(!declaration.has_field('--l', null));
	});

	test('has_field follows the vocabulary', () => {
		const vocabulary = create_css_vocabulary(['--d'], []);
		// a token is no hook, and an own bare read is one
		assert.ok(!declaration.has_field('--d', vocabulary));
		assert.ok(declaration.has_field('--g', vocabulary));
	});
});

describe('import_statement', () => {
	const create = (path: string, exports: unknown): Declaration =>
		new Declaration(
			{ path, library: { pkg_json: { name: '@pkg/lib', exports } } } as unknown as Module,
			{ name: 'Foo', kind: 'type' } as unknown as DeclarationJsonInput
		);

	test("names the source file when the package's exports map its extension", () => {
		assert.strictEqual(
			create('foo.ts', { './*.ts': { default: './dist/*.js' } }).import_statement,
			"import type {Foo} from '@pkg/lib/foo.ts';"
		);
	});

	test('names the shipped file otherwise', () => {
		assert.strictEqual(
			create('foo.ts', { './*.js': { default: './dist/*.js' } }).import_statement,
			"import type {Foo} from '@pkg/lib/foo.js';"
		);
		assert.strictEqual(
			create('foo.ts', undefined).import_statement,
			"import type {Foo} from '@pkg/lib/foo.js';"
		);
		// a `null` entry blocks the subpath
		assert.strictEqual(
			create('foo.ts', { './*.ts': null, './*.js': './dist/*.js' }).import_statement,
			"import type {Foo} from '@pkg/lib/foo.js';"
		);
	});
});
