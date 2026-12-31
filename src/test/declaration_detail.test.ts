import { describe, test, assert } from 'vitest';
import type {
	ComponentPropJsonInput,
	MemberJsonInput,
	ParameterJsonInput,
	TypeJson
} from 'svelte-docinfo/types.js';

import {
	css_hook_value_names,
	member_is_class_constructor,
	parameter_has_detail,
	to_parameter_doc_name,
	to_parameter_fragment_name,
	to_declaration_field_fragment,
	to_default_block,
	type SignatureCallable,
	to_function_signature_tokens,
	to_member_chip_modifiers,
	to_member_signature_tokens,
	to_parameter_signature_tokens,
	to_prop_signature_tokens,
	sort_css_properties_by_name,
	type SignatureToken
} from '#lib/declaration_detail.ts';

// a signature as the line a renderer produces: the tokens' text, adjacent
const to_line = (tokens: Array<SignatureToken>): string =>
	tokens.map((token) => (token.kind === 'type' ? token.type : token.text)).join('');

const to_kinds = (tokens: Array<SignatureToken>): Array<string> =>
	tokens.map((token) => token.kind);

const tree: TypeJson = { kind: 'reference', name: 'A' };

describe('to_function_signature_tokens', () => {
	test('composes the name, parameters, and return type', () => {
		const tokens = to_function_signature_tokens('f', {
			parameters: [
				{ name: 'a', type: 'A' },
				{ name: 'b', type: 'number', optional: true }
			],
			returnType: 'R'
		});
		assert.strictEqual(to_line(tokens), 'f(a: A, b?: number): R');
		assert.deepEqual(to_kinds(tokens), ['name', 'text', 'type', 'text', 'type', 'text', 'type']);
	});

	test('a function with no parameters keeps the empty list', () => {
		assert.strictEqual(
			to_line(to_function_signature_tokens('f', { returnType: 'void' })),
			'f(): void'
		);
	});

	test('a callable with no return type ends at the parameter list', () => {
		const tokens = to_function_signature_tokens('row', {
			parameters: [{ name: 'text', type: 'string' }]
		});
		assert.strictEqual(to_line(tokens), 'row(text: string)');
	});

	test('rest parameters carry the spread, and defaults stay out of the list', () => {
		const tokens = to_function_signature_tokens('f', {
			parameters: [
				{ name: 'a', type: 'number', optional: true, defaultValue: '0' },
				{ name: 'rest', type: 'string[]', rest: true }
			],
			returnType: 'void'
		});
		assert.strictEqual(to_line(tokens), 'f(a?: number, ...rest: string[]): void');
	});

	test('a generic keeps its default beside its constraint', () => {
		const tokens = to_function_signature_tokens('f', {
			genericParams: [{ name: 'T', constraint: 'A', defaultType: 'B' }]
		});
		assert.strictEqual(to_line(tokens), 'f<T extends A = B>()');
	});

	test('generics carry their constraints and defaults as types', () => {
		const tokens = to_function_signature_tokens('f', {
			genericParams: [
				{ name: 'T', constraint: 'Base' },
				{ name: 'U', defaultType: 'unknown' }
			],
			parameters: [{ name: 'x', type: 'T' }],
			returnType: 'U'
		});
		assert.strictEqual(to_line(tokens), 'f<T extends Base, U = unknown>(x: T): U');
		assert.deepInclude(tokens, { kind: 'type', type: 'Base' });
		assert.deepInclude(tokens, { kind: 'keyword', text: ' extends ' });
	});

	test('the unnamed-signature sentinels render as TypeScript writes them', () => {
		const callable = { parameters: [{ name: 'a', type: 'A' }], returnType: 'R' };
		assert.strictEqual(to_line(to_function_signature_tokens('(call)', callable)), '(a: A): R');
		const construct = to_function_signature_tokens('(construct)', callable);
		assert.strictEqual(to_line(construct), 'new (a: A): R');
		assert.deepEqual(construct[0], { kind: 'keyword', text: 'new ' });
	});

	test('types carry their structured tree when there is one', () => {
		const tokens = to_function_signature_tokens('f', {
			parameters: [{ name: 'a', type: 'A', typeInfo: tree }],
			returnType: 'A',
			returnTypeInfo: tree
		});
		const types = tokens.filter((token) => token.kind === 'type');
		assert.deepEqual(types, [
			{ kind: 'type', type: 'A', type_info: tree },
			{ kind: 'type', type: 'A', type_info: tree }
		]);
	});
});

describe('signature facts', () => {
	const cases: Array<[label: string, callable: SignatureCallable, expected: string]> = [
		[
			'a type predicate return',
			{
				parameters: [{ name: 'x', type: 'unknown' }],
				returnType: 'boolean',
				returnPredicate: { parameterName: 'x', type: 'A' }
			},
			'fn(x: unknown): x is A'
		],
		[
			'an assertion return',
			{
				parameters: [{ name: 'x', type: 'unknown' }],
				returnType: 'void',
				returnPredicate: { parameterName: 'x', asserts: true, type: 'A' }
			},
			'fn(x: unknown): asserts x is A'
		],
		[
			'a bare assertion return',
			{
				parameters: [{ name: 'x', type: 'unknown' }],
				returnType: 'void',
				returnPredicate: { parameterName: 'x', asserts: true }
			},
			'fn(x: unknown): asserts x'
		],
		[
			'a this predicate',
			{ returnType: 'boolean', returnPredicate: { parameterName: 'this', type: 'A' } },
			'fn(): this is A'
		],
		[
			'a this parameter leads the list',
			{ thisType: 'A', parameters: [{ name: 'a', type: 'number' }], returnType: 'void' },
			'fn(this: A, a: number): void'
		],
		['a this parameter alone', { thisType: 'A', returnType: 'void' }, 'fn(this: A): void'],
		[
			'destructured parameters show their patterns',
			{
				parameters: [
					{ name: '__0', pattern: '{ a, b = 1 }', type: 'A' },
					{ name: '__1', pattern: '[c]', type: 'B', optional: true }
				],
				returnType: 'void'
			},
			'fn({ a, b = 1 }: A, [c]?: B): void'
		],
		[
			'generic modifiers',
			{
				genericParams: [
					{ name: 'T', modifiers: ['const'], constraint: 'A' },
					{ name: 'U', modifiers: ['in', 'out'] }
				],
				returnType: 'void'
			},
			'fn<const T extends A, in out U>(): void'
		]
	];
	test.each(cases)('%s', (_label, callable, expected) => {
		assert.strictEqual(to_line(to_function_signature_tokens('fn', callable)), expected);
	});

	test('a predicate type and a this type keep their trees', () => {
		const tokens = to_function_signature_tokens('fn', {
			thisType: 'A',
			thisTypeInfo: tree,
			returnType: 'boolean',
			returnPredicate: { parameterName: 'this', type: 'A', typeInfo: tree }
		});
		assert.deepStrictEqual(
			tokens.filter((token) => token.kind === 'type'),
			[
				{ kind: 'type', type: 'A', type_info: tree },
				{ kind: 'type', type: 'A', type_info: tree }
			]
		);
	});

	test('a constraint and a default keep their trees', () => {
		const tokens = to_function_signature_tokens('fn', {
			genericParams: [
				{
					name: 'T',
					constraint: 'A',
					constraintInfo: tree,
					defaultType: 'A',
					defaultTypeInfo: tree
				}
			]
		});
		assert.deepStrictEqual(
			tokens.filter((token) => token.kind === 'type'),
			[
				{ kind: 'type', type: 'A', type_info: tree },
				{ kind: 'type', type: 'A', type_info: tree }
			]
		);
	});

	test("a destructured parameter's row is named by its pattern", () => {
		const param: ParameterJsonInput = { name: '__0', pattern: '{ a }', type: 'A' };
		assert.strictEqual(to_line(to_parameter_signature_tokens(param)), '{ a }: A');
	});
});

describe('to_parameter_signature_tokens', () => {
	const cases: Array<[label: string, param: ParameterJsonInput, expected: string]> = [
		['a required parameter', { name: 'a', type: 'string' }, 'a: string'],
		['an optional parameter', { name: 'a', type: 'string', optional: true }, 'a?: string'],
		['a rest parameter', { name: 'a', type: 'string[]', rest: true }, '...a: string[]'],
		[
			'a default',
			{ name: 'a', type: 'number', optional: true, defaultValue: '100' },
			'a?: number = 100'
		],
		[
			'a default that spans lines stays out of the line',
			{ name: 'a', type: 'A', optional: true, defaultValue: 'new A({\n\tb: 1\n})' },
			'a?: A'
		]
	];
	test.each(cases)('%s', (_label, param, expected) => {
		assert.strictEqual(to_line(to_parameter_signature_tokens(param)), expected);
	});

	test('the name and the default are their own tokens', () => {
		const tokens = to_parameter_signature_tokens({ name: 'a', type: 'number', defaultValue: '1' });
		assert.deepEqual(tokens, [
			{ kind: 'name', text: 'a' },
			{ kind: 'text', text: ': ' },
			{ kind: 'type', type: 'number' },
			{ kind: 'text', text: ' = ' },
			{ kind: 'value', text: '1' }
		]);
	});
});

describe('to_prop_signature_tokens', () => {
	const cases: Array<[label: string, prop: ComponentPropJsonInput, expected: string]> = [
		[
			'a type guard callback',
			{
				name: 'guard',
				type: '(x: unknown) => x is A',
				parameters: [{ name: 'x', type: 'unknown' }],
				returnType: 'boolean',
				returnPredicate: { parameterName: 'x', type: 'A', typeInfo: tree }
			},
			'guard: (x: unknown) => x is A'
		],
		[
			'a callback with a this parameter and a destructured one',
			{
				name: 'onpick',
				type: '(this: A, { a }: A) => void',
				optional: true,
				parameters: [{ name: '__1', pattern: '{ a }', type: 'A' }],
				returnType: 'void',
				thisType: 'A'
			},
			'onpick?: (this: A, { a }: A) => void'
		],
		['a required prop', { name: 'children', type: 'Snippet' }, 'children: Snippet'],
		[
			'an optional prop with a default',
			{ name: 'status', type: 'AlertStatus', optional: true, defaultValue: "'inform'" },
			"status?: AlertStatus = 'inform'"
		],
		['a name that needs quotes', { name: 'aria-label', type: 'string' }, "'aria-label': string"],
		[
			'a callback is composed from its parameters and return type',
			{
				name: 'load',
				type: '(themes?: { name: string; }[], key?: string) => { name: string; }',
				optional: true,
				parameters: [
					{ name: 'themes', type: 'Theme[]', optional: true },
					{ name: 'key', type: 'string', optional: true }
				],
				returnType: 'Theme',
				defaultValue: 'default_load'
			},
			'load?: (themes?: Theme[], key?: string) => Theme = default_load'
		],
		[
			'a callback with no parameters',
			{ name: 'onclose', type: '() => void', returnType: 'void' },
			'onclose: () => void'
		],
		[
			'a callback in a union keeps its flat type',
			{
				name: 'onpick',
				type: '((value: string) => void) | null',
				parameters: [{ name: 'value', type: 'string' }],
				returnType: 'void'
			},
			'onpick: ((value: string) => void) | null'
		],
		[
			'a callback in an intersection keeps its flat type',
			{ name: 'onclick', type: 'Handler<HTMLElement> & (() => void)', returnType: 'void' },
			'onclick: Handler<HTMLElement> & (() => void)'
		],
		[
			'a generic callback keeps its flat type',
			{
				name: 'map',
				type: '<T>(value: T) => T',
				parameters: [{ name: 'value', type: 'T' }],
				returnType: 'T'
			},
			'map: <T>(value: T) => T'
		],
		[
			'a callback typed by a named function type keeps the name',
			{
				name: 'onpick',
				type: 'Handler',
				parameters: [{ name: 'value', type: 'string' }],
				returnType: 'void'
			},
			'onpick: Handler'
		],
		[
			'a snippet is not a callback',
			{
				name: 'row',
				type: 'Snippet<[text: string]>',
				parameters: [{ name: 'text', type: 'string' }]
			},
			'row: Snippet<[text: string]>'
		]
	];
	test.each(cases)('%s', (_label, prop, expected) => {
		assert.strictEqual(to_line(to_prop_signature_tokens(prop)), expected);
	});
});

describe('to_member_signature_tokens', () => {
	const cases: Array<[label: string, member: MemberJsonInput, expected: string]> = [
		[
			'a property',
			{ name: 'id', kind: 'variable', typeSignature: 'string | null' },
			'id: string | null'
		],
		[
			'a function-typed property the data marks',
			{
				name: 'now',
				kind: 'function',
				property: true,
				typeSignature: '(): number',
				modifiers: ['readonly'],
				returnType: 'number'
			},
			'readonly now: () => number'
		],
		[
			'an optional function-typed property with a default',
			{
				name: 'enabled',
				kind: 'function',
				property: true,
				optional: true,
				typeSignature: '(a: A): boolean',
				parameters: [{ name: 'a', type: 'A' }],
				returnType: 'boolean',
				defaultValue: '() => true'
			},
			'enabled?: (a: A) => boolean = () => true'
		],
		[
			'a generic function-typed property with a predicate',
			{
				name: 'guard',
				kind: 'function',
				property: true,
				typeSignature: '<T>(x: T): x is T',
				genericParams: [{ name: 'T' }],
				parameters: [{ name: 'x', type: 'T' }],
				returnType: 'boolean',
				returnPredicate: { parameterName: 'x', type: 'T' }
			},
			'guard: <T>(x: T) => x is T'
		],
		[
			'an overloaded function-typed property keeps the method form its overloads list in',
			{
				name: 'a',
				kind: 'function',
				property: true,
				typeSignature: '(a: string): string',
				parameters: [{ name: 'a', type: 'string' }],
				returnType: 'string',
				overloads: [
					{ typeSignature: '(a: string): string', returnType: 'string' },
					{ typeSignature: '(a: number): number', returnType: 'number' }
				]
			},
			'a(a: string): string'
		],
		[
			'a function-typed property whose extraction failed keeps the flat method form',
			{
				name: 'guard',
				kind: 'function',
				property: true,
				typeSignature: '(x: unknown): x is A',
				partial: true
			},
			'guard(x: unknown): x is A'
		],
		[
			'an optional property with a default',
			{
				name: 'id',
				kind: 'variable',
				typeSignature: 'string',
				optional: true,
				defaultValue: "'a'"
			},
			"id?: string = 'a'"
		],
		[
			'keyword modifiers lead, in the order TypeScript writes them',
			{
				name: 'id',
				kind: 'variable',
				typeSignature: 'string',
				modifiers: ['readonly', 'static', 'protected']
			},
			'protected static readonly id: string'
		],
		[
			'every keyword modifier has its place',
			{
				name: 'id',
				kind: 'variable',
				typeSignature: 'string',
				modifiers: ['readonly', 'abstract', 'static', 'public']
			},
			'public static abstract readonly id: string'
		],
		[
			'accessor modifiers stay out of the line',
			{ name: 'show', kind: 'variable', typeSignature: 'boolean', modifiers: ['getter', 'setter'] },
			'show: boolean'
		],
		[
			'a name that is not an identifier is quoted',
			{ name: 'default-src', kind: 'variable', typeSignature: 'string', optional: true },
			"'default-src'?: string"
		],
		[
			'a quote inside a name is escaped',
			{ name: "it's", kind: 'variable', typeSignature: 'string' },
			"'it\\'s': string"
		],
		[
			'a numeric key stays bare',
			{ name: '0', kind: 'variable', typeSignature: 'string' },
			'0: string'
		],
		[
			'a decimal key stays bare',
			{ name: '1.5', kind: 'variable', typeSignature: 'string' },
			'1.5: string'
		],
		[
			'a name of digits that is not a number as JS prints it is quoted',
			{ name: '007', kind: 'variable', typeSignature: 'string' },
			"'007': string"
		],
		[
			'a negative number is quoted',
			{ name: '-1', kind: 'variable', typeSignature: 'string' },
			"'-1': string"
		],
		[
			'a dollar name is an identifier',
			{ name: '$state', kind: 'variable', typeSignature: 'string' },
			'$state: string'
		],
		[
			'an index signature',
			{ name: '[key: string]', kind: 'variable', typeSignature: 'number' },
			'[key: string]: number'
		],
		['a property with no extracted type', { name: 'id', kind: 'variable', partial: true }, 'id'],
		[
			'a method',
			{
				name: 'repeat',
				kind: 'function',
				typeSignature: '(fn: () => void, ms: number): () => void',
				parameters: [
					{ name: 'fn', type: '() => void' },
					{ name: 'ms', type: 'number' }
				],
				returnType: '() => void'
			},
			'repeat(fn: () => void, ms: number): () => void'
		],
		[
			'an optional method with a default',
			{
				name: 'enabled',
				kind: 'function',
				typeSignature: '(): boolean',
				optional: true,
				returnType: 'boolean',
				defaultValue: '() => true'
			},
			'enabled?(): boolean = () => true'
		],
		[
			'a generic method',
			{
				name: 'get',
				kind: 'function',
				genericParams: [{ name: 'T' }],
				parameters: [{ name: 'key', type: 'string' }],
				returnType: 'T'
			},
			'get<T>(key: string): T'
		],
		[
			'a call signature has no name',
			{
				name: '(call)',
				kind: 'function',
				typeSignature: '(state: State): void',
				parameters: [{ name: 'state', type: 'State' }],
				returnType: 'void'
			},
			'(state: State): void'
		],
		[
			'a method whose extraction failed keeps its flat signature',
			{ name: 'run', kind: 'function', typeSignature: '(): void', partial: true },
			'run(): void'
		],
		[
			'a type predicate method',
			{
				name: 'guard',
				kind: 'function',
				typeSignature: '(x: unknown): x is A',
				parameters: [{ name: 'x', type: 'unknown' }],
				returnType: 'boolean',
				returnPredicate: { parameterName: 'x', type: 'A' }
			},
			'guard(x: unknown): x is A'
		],
		[
			'a method with a destructured parameter',
			{
				name: 'run',
				kind: 'function',
				typeSignature: '({ a, b }: Options): void',
				parameters: [{ name: '__0', pattern: '{ a, b }', type: 'Options' }],
				returnType: 'void'
			},
			'run({ a, b }: Options): void'
		],
		[
			'a constructor whose extraction failed keeps its flat signature',
			{ name: 'constructor', kind: 'constructor', typeSignature: '(a: string): A', partial: true },
			'constructor(a: string): A'
		],
		[
			'a construct signature with nothing extracted is the bare keyword',
			{ name: '(construct)', kind: 'constructor', partial: true },
			'new'
		],
		[
			'a class constructor',
			{
				name: 'constructor',
				kind: 'constructor',
				typeSignature: '(options?: Options | undefined): A',
				parameters: [{ name: 'options', type: 'Options', optional: true }]
			},
			'constructor(options?: Options)'
		],
		[
			'a construct signature keeps its flat signature, for the return type',
			{ name: '(construct)', kind: 'constructor', typeSignature: '(x: number): A' },
			'new (x: number): A'
		]
	];
	test.each(cases)('%s', (_label, member, expected) => {
		assert.strictEqual(to_line(to_member_signature_tokens(member)), expected);
	});

	test('keyword modifiers are keyword tokens ahead of the name', () => {
		const tokens = to_member_signature_tokens({
			name: 'id',
			kind: 'variable',
			typeSignature: 'string',
			modifiers: ['readonly']
		});
		assert.deepEqual(tokens.slice(0, 2), [
			{ kind: 'keyword', text: 'readonly ' },
			{ kind: 'name', text: 'id' }
		]);
	});

	test('a construct signature leads with a keyword token', () => {
		const tokens = to_member_signature_tokens({
			name: '(construct)',
			kind: 'constructor',
			typeSignature: '(x: number): A'
		});
		assert.deepEqual(tokens[0], { kind: 'keyword', text: 'new ' });
	});

	test('a property carries its structured tree', () => {
		const tokens = to_member_signature_tokens({
			name: 'a',
			kind: 'variable',
			typeSignature: 'A',
			typeInfo: tree
		});
		assert.deepInclude(tokens, { kind: 'type', type: 'A', type_info: tree });
	});

	test('omit_type leaves an enum value as its name', () => {
		const tokens = to_member_signature_tokens(
			{ name: 'a', kind: 'variable', typeSignature: 'A.a' },
			{ omit_type: true }
		);
		assert.deepEqual(tokens, [{ kind: 'name', text: 'a' }]);
	});
});

describe('to_member_chip_modifiers', () => {
	test('keeps the modifiers that are not keywords in the signature', () => {
		assert.deepEqual(
			to_member_chip_modifiers({
				name: 'show',
				kind: 'variable',
				modifiers: ['public', 'protected', 'static', 'abstract', 'readonly', 'getter', 'setter']
			}),
			['getter', 'setter']
		);
	});

	test('a member with no modifiers has none', () => {
		assert.deepEqual(to_member_chip_modifiers({ name: 'show', kind: 'variable' }), []);
	});
});

describe('a property with a named function type', () => {
	test('renders its tree and not its expanded signature', () => {
		const tokens = to_member_signature_tokens({
			name: 'handler',
			kind: 'function',
			property: true,
			typeSignature: '(e: Event): void',
			parameters: [{ name: 'e', type: 'Event' }],
			returnType: 'void',
			typeInfo: { kind: 'reference', name: 'Handler' }
		});
		assert.deepEqual(tokens, [
			{ kind: 'name', text: 'handler' },
			{ kind: 'text', text: ': ' },
			{
				kind: 'type',
				type: '(e: Event): void',
				type_info: { kind: 'reference', name: 'Handler' }
			}
		]);
	});
});

describe('to_parameter_doc_name', () => {
	test("the tag's name, else the pattern, else the parameter's own", () => {
		assert.strictEqual(
			to_parameter_doc_name({ name: '__0', pattern: '{ a }', docName: 'options', type: 'O' }),
			'options'
		);
		assert.strictEqual(
			to_parameter_doc_name({ name: '__0', pattern: '{ a }', type: 'O' }),
			'{ a }'
		);
		assert.strictEqual(to_parameter_doc_name({ name: 'a', type: 'A' }), 'a');
	});
});

describe('to_parameter_fragment_name', () => {
	test("a docName naming a sibling parameter gives way to the parameter's own", () => {
		const destructured = { name: '__0', pattern: '{ a }', docName: 'options', type: 'O' };
		assert.strictEqual(to_parameter_fragment_name(destructured, [destructured]), 'options');
		const sibling = { name: 'options', type: 'X' };
		assert.strictEqual(to_parameter_fragment_name(destructured, [destructured, sibling]), '__0');
	});
});

describe('member_is_class_constructor', () => {
	test('a class constructor is, a construct signature and other members are not', () => {
		assert.ok(member_is_class_constructor({ name: 'constructor', kind: 'constructor' }));
		assert.ok(!member_is_class_constructor({ name: '(construct)', kind: 'constructor' }));
		assert.ok(!member_is_class_constructor({ name: 'constructor', kind: 'function' }));
	});
});

describe('to_default_block', () => {
	const cases: Array<[label: string, value: string | undefined, expected: string | undefined]> = [
		['no default', undefined, undefined],
		['a single-line default', "'inform'", undefined],
		['a default that spans lines, dedented', 'new A({\n\t\tb: 1\n\t})', 'new A({\n\tb: 1\n})']
	];
	test.each(cases)('%s', (_label, value, expected) => {
		assert.strictEqual(to_default_block(value), expected);
	});
});

describe('parameter_has_detail', () => {
	const cases: Array<[label: string, param: ParameterJsonInput, expected: boolean]> = [
		['a bare parameter', { name: 'a', type: 'string' }, false],
		['an optional parameter', { name: 'a', type: 'string', optional: true }, false],
		['a description', { name: 'a', type: 'string', description: 'the thing' }, true],
		['a default', { name: 'a', type: 'string', defaultValue: "''" }, true],
		[
			'documented properties',
			{ name: 'a', type: 'Options', propertyDescriptions: { cache: 'reused' } },
			true
		],
		['an empty properties record', { name: 'a', type: 'Options', propertyDescriptions: {} }, false]
	];
	test.each(cases)('%s', (_label, param, expected) => {
		assert.strictEqual(parameter_has_detail(param), expected);
	});
});

describe('to_declaration_field_fragment', () => {
	const cases: Array<[label: string, path: Array<string>, expected: string | undefined]> = [
		['a field', ['toggle'], 'A.toggle'],
		['a nested parameter', ['toggle', 'event'], 'A.toggle.event'],
		['a hyphenated name', ['default-src'], 'A.default-src'],
		['a CSS custom property', ['--a_color'], 'A.--a_color'],
		['a dollar name', ['$state'], 'A.$state'],
		['a quoted key', ['peer/ping'], 'A.peer/ping'],
		['a non-ASCII name', ['café'], 'A.café'],
		['a name holding the separator', ['a.b'], undefined],
		['a computed name', ['[Symbol.iterator]'], undefined],
		['the construct sentinel', ['(construct)'], undefined],
		['an index signature', ['[key: string]'], undefined],
		['the call sentinel', ['(call)'], undefined],
		['a parameter of an unaddressable member', ['(call)', 'state'], undefined],
		['no field', [], undefined]
	];
	test.each(cases)('%s', (_label, path, expected) => {
		assert.strictEqual(to_declaration_field_fragment('A', ...path), expected);
	});
});

describe('sort_css_properties_by_name', () => {
	test('sorts by name into a new array', () => {
		const properties = [
			{ name: '--b', sourceLine: 1 },
			{ name: '--a_2', sourceLine: 2 },
			{ name: '--a', sourceLine: 3 }
		];
		const sorted = sort_css_properties_by_name(properties);
		assert.deepEqual(
			sorted.map((p) => p.name),
			['--a', '--a_2', '--b']
		);
		assert.notStrictEqual(sorted, properties);
		assert.strictEqual(properties[0]!.name, '--b');
	});
});

describe('css_hook_value_names', () => {
	const hook = (fallback?: string, default_value?: string) => ({
		name: '--a',
		sourceLine: 1,
		fallback,
		default: default_value
	});

	test('finds a read in the fallback', () => {
		assert.ok(css_hook_value_names(hook('var(--b)'), '--b'));
		assert.ok(css_hook_value_names(hook('var( --b , 1px)'), '--b'));
		assert.ok(css_hook_value_names(hook('calc(var(--b) * 2)'), '--b'));
	});

	test('finds a read in the documented default', () => {
		assert.ok(css_hook_value_names(hook(undefined, 'var(--b)'), '--b'));
	});

	test('a longer name is not a match', () => {
		assert.ok(!css_hook_value_names(hook('var(--b_c)'), '--b'));
		assert.ok(!css_hook_value_names(hook('var(--b-c)'), '--b'));
	});

	test('a name outside a read is not a match', () => {
		assert.ok(!css_hook_value_names(hook('--b'), '--b'));
		assert.ok(!css_hook_value_names(hook(), '--b'));
	});
});
