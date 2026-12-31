/**
 * @vitest-environment jsdom
 */
import { describe, test, assert, afterEach, vi } from 'vitest';
import { flushSync } from 'svelte';
import type { DeclarationJsonInput } from 'svelte-docinfo/types.js';

import { Declaration } from '#lib/declaration.svelte.ts';
import type { Module } from '#lib/module.svelte.ts';
import DeclarationDetailHarness from './DeclarationDetailHarness.svelte';
import { mount_component, unmount_component } from './test_helpers.ts';
import { fake_library } from './library_test_helpers.ts';
import { create_css_vocabulary, type CssVocabulary } from '#lib/css_vocabulary.ts';

const mock_page = vi.hoisted(() => ({ url: new URL('https://fuz.test/docs/api/A.svelte') }));
vi.mock('$app/state', () => ({ page: mock_page }));

let mounted: { instance: any; container: HTMLElement } | null = null;

afterEach(async () => {
	if (mounted) {
		await unmount_component(mounted.instance, mounted.container);
		mounted = null;
	}
});

// `import_statement` reads the module's path and the library's package name;
// nothing else rendered here touches the module, and `ModuleLink` resolves
// against the fake library, finding nothing unless `names` supplies declarations
const mount_detail = (
	json: Record<string, unknown>,
	names: Array<string> = [],
	depth?: number,
	css_vocabulary?: CssVocabulary | null
): HTMLElement => {
	const module = { path: 'A.svelte', library: { pkg_json: { name: 'pkg' } } };
	const declaration = new Declaration(
		module as unknown as Module,
		json as unknown as DeclarationJsonInput
	);
	mounted = mount_component(DeclarationDetailHarness as any, {
		declaration,
		library: fake_library(names),
		depth,
		css_vocabulary
	});
	flushSync();
	return mounted.container;
};

const find_section = (container: HTMLElement, label: string): HTMLElement => {
	const heading = Array.from(container.querySelectorAll('h4')).find((h) => h.textContent === label);
	assert.ok(heading, `expected the ${label} section`);
	return heading.parentElement!;
};

const find_css_section = (container: HTMLElement): HTMLElement =>
	find_section(container, 'CSS custom properties');

const to_labels = (container: HTMLElement): Array<string> =>
	Array.from(container.querySelectorAll('h4')).map((h) => h.textContent);

// a field's signature line, exactly as rendered — `textContent` equality
// catches a stray space between tokens
const to_signatures = (section: HTMLElement): Array<string> =>
	Array.from(
		section.querySelectorAll(':scope > section > .field-header .declaration-signature')
	).map((el) => el.textContent);

describe('DeclarationDetail field', () => {
	const json = {
		name: 'f',
		kind: 'function',
		typeSignature: '(a: A, b: B): void',
		parameters: [
			{ name: 'a', type: 'A', description: 'the first' },
			{ name: 'b', type: 'B', description: 'the second' }
		],
		returnType: 'void'
	};
	const to_targeted = (container: HTMLElement): Array<string | undefined> =>
		Array.from(
			container.querySelectorAll('.field-header.targeted [id]'),
			(el) => el.id || undefined
		);

	afterEach(() => {
		mock_page.url = new URL('https://fuz.test/docs/api/A.svelte');
	});

	test('is marked when the url has its fragment, as after a navigation', () => {
		mock_page.url = new URL('https://fuz.test/docs/api/A.svelte#f.b');
		const container = mount_detail(json);
		assert.deepEqual(to_targeted(container), ['f.b']);
	});

	test('is not marked by the fragment of its declaration, or by none', () => {
		assert.deepEqual(to_targeted(mount_detail(json)), []);
		mock_page.url = new URL('https://fuz.test/docs/api/A.svelte#f');
		assert.deepEqual(to_targeted(mount_detail(json)), []);
	});
});

describe('DeclarationDetail signature', () => {
	test('a function gets a composed signature with each type linked', () => {
		const container = mount_detail(
			{
				name: 'f',
				kind: 'function',
				typeSignature: '(a: A, b?: number | undefined): R',
				parameters: [
					{ name: 'a', type: 'A' },
					{ name: 'b', type: 'number', optional: true }
				],
				returnType: 'R'
			},
			['A', 'R']
		);
		const block = container.querySelector('code.signature-block');
		assert.ok(block, 'expected the composed signature');
		assert.strictEqual(block.textContent, 'f(a: A, b?: number): R');
		// a `title` would show to a mouse only
		assert.notOk(container.querySelector('[title]'));
		assert.strictEqual(block.querySelector('strong')?.textContent, 'f');
		assert.deepEqual(
			Array.from(block.querySelectorAll('a')).map((a) => a.getAttribute('href')),
			['/docs/api/x.ts#A', '/docs/api/x.ts#R']
		);
	});

	test('a type predicate composes, its type linked', () => {
		const container = mount_detail(
			{
				name: 'f',
				kind: 'function',
				typeSignature: '(value: object): value is A',
				parameters: [{ name: 'value', type: 'object' }],
				returnType: 'boolean',
				returnPredicate: { parameterName: 'value', type: 'A' }
			},
			['A']
		);
		const block = container.querySelector('code.signature-block');
		assert.ok(block, 'expected the composed signature');
		assert.strictEqual(block.textContent, 'f(value: object): value is A');
		assert.deepEqual(
			Array.from(block.querySelectorAll('a')).map((a) => a.getAttribute('href')),
			['/docs/api/x.ts#A']
		);
	});

	test('a snippet gets a composed signature ending at its parameters', () => {
		const container = mount_detail({
			name: 'row',
			kind: 'snippet',
			typeSignature: 'Snippet<[text: string]>',
			parameters: [{ name: 'text', type: 'string' }]
		});
		assert.strictEqual(
			container.querySelector('code.signature-block')?.textContent,
			'row(text: string)'
		);
	});

	test('overloads get composed signatures, their parameters a level under the label', () => {
		const container = mount_detail({
			name: 'f',
			kind: 'function',
			overloads: [
				{
					typeSignature: '(a: string): string',
					parameters: [{ name: 'a', type: 'string', description: 'the text' }],
					returnType: 'string'
				},
				{
					typeSignature: '(a: unknown): a is A',
					parameters: [{ name: 'a', type: 'unknown' }],
					returnType: 'boolean',
					returnPredicate: { parameterName: 'a', type: 'A' }
				}
			]
		});
		const section = find_section(container, 'overloads');
		const entries = Array.from(section.querySelectorAll(':scope > section'));
		assert.strictEqual(
			entries[0]!.querySelector('code.signature-block')?.textContent,
			'f(a: string): string'
		);
		assert.strictEqual(entries[0]!.querySelector('h5')?.textContent, 'a');
		assert.strictEqual(
			entries[1]!.querySelector('code.signature-block')?.textContent,
			'f(a: unknown): a is A'
		);
	});

	test('a composed signature states the generics, so their section is dropped', () => {
		const container = mount_detail({
			name: 'f',
			kind: 'function',
			genericParams: [{ name: 'T', constraint: 'A' }],
			parameters: [{ name: 'a', type: 'T' }],
			returnType: 'T'
		});
		assert.strictEqual(
			container.querySelector('code.signature-block')?.textContent,
			'f<T extends A>(a: T): T'
		);
		assert.notInclude(to_labels(container), 'generics');
	});

	test('a declaration with no composed signature keeps its generics section', () => {
		const container = mount_detail({
			name: 'A',
			kind: 'class',
			genericParams: [{ name: 'T', constraint: 'B' }]
		});
		assert.include(to_labels(container), 'generics');
		assert.include(container.textContent, 'constraint');
	});

	test('a function whose extraction failed keeps the flat signature', () => {
		const container = mount_detail({
			name: 'f',
			kind: 'function',
			typeSignature: '(a: A): R',
			parameters: [{ name: 'a', type: 'A' }],
			partial: true
		});
		assert.strictEqual(container.querySelector('.signature-block'), null);
		assert.include(container.textContent, '(a: A): R');
		// with no composed signature, every parameter keeps its row
		assert.deepEqual(to_signatures(find_section(container, 'parameters')), ['a: A']);
	});

	test('a signature that only repeats the name is dropped', () => {
		const container = mount_detail({ name: 'A', kind: 'interface', typeSignature: 'A' });
		// the import statement is the only code block left
		const blocks = Array.from(container.querySelectorAll('code[data-lang="ts"]'));
		assert.strictEqual(blocks.length, 1);
		assert.include(blocks[0]!.textContent, 'import');
	});

	test('a flat signature that says more than the name stays', () => {
		const container = mount_detail({ name: 'A', kind: 'type', typeSignature: '{ a: string; }' });
		assert.include(container.textContent, '{ a: string; }');
	});

	test('the description comes before the import statement', () => {
		const container = mount_detail({ name: 'A', kind: 'interface', docComment: 'Describes it.' });
		const text = container.textContent;
		assert.isBelow(text.indexOf('Describes it.'), text.indexOf('import'));
	});
});

describe('DeclarationDetail parameters', () => {
	test('only parameters with more to say than the signature get a row', () => {
		const container = mount_detail({
			name: 'f',
			kind: 'function',
			parameters: [
				{ name: 'a', type: 'string' },
				{ name: 'b', type: 'string', description: 'the second' },
				{ name: 'c', type: 'number', optional: true, defaultValue: '1' }
			],
			returnType: 'void'
		});
		const section = find_section(container, 'parameters');
		assert.deepEqual(to_signatures(section), ['b: string', 'c?: number = 1']);
		assert.include(section.textContent, 'the second');
	});

	test('a function whose parameters add nothing has no parameters section', () => {
		const container = mount_detail({
			name: 'f',
			kind: 'function',
			parameters: [{ name: 'a', type: 'string' }],
			returnType: 'void'
		});
		assert.notInclude(to_labels(container), 'parameters');
	});

	test('a parameter row lists its documented properties', () => {
		const container = mount_detail({
			name: 'f',
			kind: 'function',
			parameters: [
				{ name: 'options', type: 'Options', propertyDescriptions: { cache: 'reused', '[].id': '' } }
			]
		});
		const items = Array.from(find_section(container, 'parameters').querySelectorAll('li'));
		assert.deepEqual(
			items.map((li) => li.querySelector('code')?.textContent),
			['options.cache', 'options[].id']
		);
		assert.include(items[0]!.textContent, 'reused');
	});

	test('returns shows only with a description', () => {
		const bare = mount_detail({ name: 'f', kind: 'function', returnType: 'R' });
		assert.notInclude(to_labels(bare), 'returns');
	});

	test('a returns description gets its section', () => {
		const container = mount_detail({
			name: 'f',
			kind: 'function',
			returnType: 'R',
			returnDescription: 'the result'
		});
		assert.include(find_section(container, 'returns').textContent, 'the result');
	});
});

describe('DeclarationDetail fields', () => {
	test('members are headed by their signatures, under a label', () => {
		const container = mount_detail(
			{
				name: 'A',
				kind: 'class',
				members: [
					{ name: 'id', kind: 'variable', typeSignature: 'string | null', modifiers: ['readonly'] },
					{
						name: 'show',
						kind: 'variable',
						typeSignature: 'boolean',
						modifiers: ['getter'],
						reactivity: '$derived'
					},
					{
						name: 'constructor',
						kind: 'constructor',
						typeSignature: '(options?: Options | undefined): A',
						parameters: [{ name: 'options', type: 'Options', optional: true }]
					},
					{ name: 'toggle', kind: 'function', typeSignature: '(): void', returnType: 'void' }
				]
			},
			['Options']
		);
		const section = find_section(container, 'members');
		assert.deepEqual(to_signatures(section), [
			'readonly id: string | null',
			'show: boolean',
			'constructor(options?: Options)',
			'toggle(): void'
		]);
		const entries = Array.from(section.querySelectorAll(':scope > section'));
		// the field's heading is its name alone
		assert.deepEqual(
			entries.map((entry) => entry.querySelector('h5')?.textContent),
			['id', 'show', 'constructor', 'toggle']
		);
		// non-keyword modifiers and reactivity are chips
		assert.deepEqual(
			Array.from(entries[1]!.querySelectorAll('.field-header .chip')).map((c) => c.textContent),
			['getter', '$derived']
		);
		// the composed constructor links its parameter's type
		assert.strictEqual(
			entries[2]!.querySelector('.declaration-signature a')?.getAttribute('href'),
			'/docs/api/x.ts#Options'
		);
		assert.notOk(section.querySelector('[title]'));
		// the name's heading sits in a block-level wrapper, where a heading may be
		assert.strictEqual(entries[0]!.querySelector('h5')?.parentElement?.tagName, 'DIV');
	});

	test('a method lists only its parameters with detail, a level down, and its returns prose', () => {
		const container = mount_detail({
			name: 'A',
			kind: 'interface',
			members: [
				{
					name: 'repeat',
					kind: 'function',
					parameters: [
						{ name: 'fn', type: '() => void' },
						{ name: 'ms', type: 'number', description: 'the interval' }
					],
					returnType: '() => void',
					returnDescription: 'stops the loop'
				}
			]
		});
		const entry = find_section(container, 'members').querySelector(':scope > section')!;
		assert.deepEqual(
			Array.from(entry.querySelectorAll('h6')).map((h) => h.textContent),
			['ms']
		);
		assert.include(entry.textContent, 'the interval');
		assert.include(entry.textContent, 'stops the loop');
		// not a `p`, which block prose in the description would break out of
		const returns_label = Array.from(entry.querySelectorAll('strong')).find(
			(el) => el.textContent === 'returns'
		);
		assert.strictEqual(returns_label?.parentElement?.tagName, 'DIV');
	});

	test('a method lists each of its overloads beneath the first signature', () => {
		const container = mount_detail({
			name: 'A',
			kind: 'interface',
			members: [
				{
					name: 'send',
					kind: 'function',
					parameters: [{ name: 'a', type: 'string', description: 'the text' }],
					returnType: 'void',
					overloads: [
						{
							typeSignature: '(a: string): void',
							parameters: [{ name: 'a', type: 'string', description: 'the text' }],
							returnType: 'void'
						},
						{
							typeSignature: '(a: number, b: number): void',
							parameters: [
								{ name: 'a', type: 'number' },
								{ name: 'b', type: 'number' }
							],
							returnType: 'void',
							docComment: 'The numeric form.'
						}
					]
				}
			]
		});
		const entry = find_section(container, 'members').querySelector(':scope > section')!;
		assert.deepEqual(
			Array.from(entry.querySelectorAll('code.signature-block')).map((el) => el.textContent),
			['send(a: string): void', 'send(a: number, b: number): void']
		);
		assert.include(entry.textContent, 'The numeric form.');
		// the first signature's parameter row renders once, under its overload
		assert.strictEqual(entry.querySelectorAll('h6').length, 1);
	});

	test('a default that spans lines drops to a dedented block', () => {
		const container = mount_detail({
			name: 'A',
			kind: 'component',
			props: [
				{
					name: 'state',
					type: 'State',
					optional: true,
					defaultValue: 'new State({\n\t\ta: 1\n\t})'
				}
			]
		});
		const section = find_section(container, 'props');
		assert.deepEqual(to_signatures(section), ['state?: State']);
		const block = section.querySelector(':scope > section code[data-lang="ts"]:not(.inline)');
		assert.strictEqual(block?.textContent, 'new State({\n\ta: 1\n})');
	});

	test('a name that is not an identifier is quoted', () => {
		const container = mount_detail({
			name: 'A',
			kind: 'interface',
			members: [{ name: 'default-src', kind: 'variable', typeSignature: 'string', optional: true }]
		});
		assert.deepEqual(to_signatures(find_section(container, 'members')), ["'default-src'?: string"]);
		// the anchor keeps the bare name
		assert.ok(container.querySelector('[id="A.default-src"]'));
	});

	test('an enum value is headed by its name alone', () => {
		const container = mount_detail({
			name: 'A',
			kind: 'enum',
			typeSignature: 'A',
			members: [{ name: 'a', kind: 'variable', typeSignature: 'A.a' }]
		});
		assert.deepEqual(to_signatures(find_section(container, 'members')), ['a']);
	});

	test('props are headed by their signatures, with bindable as a chip', () => {
		const container = mount_detail({
			name: 'A',
			kind: 'component',
			props: [
				{ name: 'status', type: 'Status', optional: true, defaultValue: "'inform'" },
				{ name: 'value', type: 'string', bindable: true }
			]
		});
		const section = find_section(container, 'props');
		assert.deepEqual(to_signatures(section), ["status?: Status = 'inform'", 'value: string']);
		const entries = Array.from(section.querySelectorAll(':scope > section'));
		assert.strictEqual(entries[0]!.querySelector('.chip'), null);
		assert.strictEqual(entries[1]!.querySelector('.chip')?.textContent, 'bindable');
	});

	test('members come before examples', () => {
		const container = mount_detail({
			name: 'A',
			kind: 'class',
			examples: ['an example'],
			members: [{ name: 'id', kind: 'variable', typeSignature: 'string' }]
		});
		const labels = to_labels(container);
		assert.isBelow(labels.indexOf('members'), labels.indexOf('examples'));
	});
});

describe('DeclarationDetail heading levels', () => {
	const json = {
		name: 'A',
		kind: 'class',
		members: [
			{
				name: 'toggle',
				kind: 'function',
				parameters: [{ name: 'event', type: 'Event', description: 'the trigger' }],
				returnType: 'void'
			}
		]
	};
	const to_tags = (container: HTMLElement): Array<string> =>
		Array.from(container.querySelectorAll('h1, h2, h3, h4, h5, h6')).map((h) => h.tagName);

	const cases: Array<[label: string, depth: number | undefined, expected: Array<string>]> = [
		['outside any section, as on a module page', undefined, ['H4', 'H5', 'H6']],
		['under an h2 declaration heading', 1, ['H3', 'H4', 'H5']],
		['under an h3 declaration heading', 2, ['H4', 'H5', 'H6']],
		['deeper, clamped at h6', 3, ['H5', 'H6', 'H6']]
	];
	test.each(cases)('%s', (_label, depth, expected) => {
		assert.deepEqual(to_tags(mount_detail(json, [], depth)), expected);
	});
});

describe('DeclarationDetail field anchors', () => {
	const to_ids = (container: HTMLElement): Array<string> =>
		Array.from(container.querySelectorAll('[id]')).map((el) => el.id);

	test('fields carry their `Declaration.field` fragment as an id, with a hashlink', () => {
		const container = mount_detail({
			name: 'A',
			kind: 'class',
			members: [
				{ name: 'id', kind: 'variable', typeSignature: 'string' },
				{
					name: 'toggle',
					kind: 'function',
					parameters: [{ name: 'event', type: 'Event', description: 'the trigger' }],
					returnType: 'void'
				}
			]
		});
		assert.deepEqual(to_ids(container), ['A.id', 'A.toggle', 'A.toggle.event']);
		const hashlinks = Array.from(container.querySelectorAll('a.hashlink'));
		assert.deepEqual(
			hashlinks.map((a) => a.getAttribute('href')),
			['#A.id', '#A.toggle', '#A.toggle.event']
		);
		// each names its target, so they aren't one repeated label
		assert.deepEqual(
			hashlinks.map((a) => a.getAttribute('aria-label')),
			['link to A.id', 'link to A.toggle', 'link to A.toggle.event']
		);
	});

	test('a function addresses its parameters', () => {
		const fn = mount_detail({
			name: 'f',
			kind: 'function',
			parameters: [{ name: 'a', type: 'string', description: 'the first' }]
		});
		assert.deepEqual(to_ids(fn), ['f.a']);
	});

	test('a component addresses its props and CSS custom properties', () => {
		const container = mount_detail({
			name: 'A',
			kind: 'component',
			props: [{ name: 'status', type: 'string' }],
			cssCustomProperties: [{ name: '--a_color', fallback: 'red', sourceLine: 3 }]
		});
		assert.deepEqual(to_ids(container), ['A.status', 'A.--a_color']);
	});

	test('a name that cannot be a unique id gets none', () => {
		const container = mount_detail({
			name: 'A',
			kind: 'type',
			members: [
				{ name: '[key: string]', kind: 'variable', typeSignature: 'number' },
				{ name: '(call)', kind: 'function', returnType: 'void' }
			]
		});
		assert.deepEqual(to_ids(container), []);
	});
});

describe('DeclarationDetail flat type links', () => {
	test('heritage links the names inside its tree', () => {
		const container = mount_detail(
			{
				name: 'A',
				kind: 'class',
				extends: ['Base<Options>'],
				extendsInfo: [
					{ kind: 'reference', name: 'Base', typeArgs: [{ kind: 'reference', name: 'Options' }] }
				]
			},
			['Base', 'Options']
		);
		const section = find_section(container, 'inheritance');
		assert.include(section.textContent, 'Base<Options>');
		assert.deepEqual(
			Array.from(section.querySelectorAll('a')).map((a) => a.textContent),
			['Base', 'Options']
		);
	});

	test('a throws type links when it resolves', () => {
		const container = mount_detail(
			{ name: 'f', kind: 'function', throws: [{ type: 'AError', description: 'when it fails' }] },
			['AError']
		);
		const section = find_section(container, 'throws');
		assert.strictEqual(section.querySelector('a')?.getAttribute('href'), '/docs/api/x.ts#AError');
		assert.include(section.textContent, 'when it fails');
	});

	test('throws and mutates descriptions render as mdz', () => {
		const container = mount_detail({
			name: 'f',
			kind: 'function',
			throws: [{ description: 'when `a` is empty' }],
			mutates: { items: 'appends to `items`' }
		});
		// inline code, not literal backticks
		assert.strictEqual(
			find_section(container, 'throws').querySelector('li code')?.textContent,
			'a'
		);
		assert.notInclude(find_section(container, 'throws').textContent, '`');
		assert.notInclude(find_section(container, 'mutates').textContent, '`');
	});
});

describe('DeclarationDetail CSS custom properties', () => {
	// with no vocabulary, svelte-docinfo's inference from the reads alone
	const mount_css_detail = (
		json: Record<string, unknown>,
		css_vocabulary: CssVocabulary | null = null
	): HTMLElement => mount_detail(json, [], undefined, css_vocabulary);

	test('an all-inferred list marks every row and explains the chip', () => {
		const container = mount_css_detail({
			name: 'A',
			kind: 'component',
			cssCustomProperties: [
				{ name: '--a', fallback: 'red', sourceLine: 3 },
				{ name: '--b', fallback: '1px', sourceLine: 4 }
			]
		});
		const section = find_css_section(container);
		const rows = Array.from(section.querySelectorAll(':scope > section'));
		assert.deepEqual(
			rows.map((row) => row.querySelector('.chip')?.textContent),
			['inferred', 'inferred']
		);
		assert.include(section.querySelector(':scope > p')?.textContent, '@cssprop');
	});

	test('a mixed list marks the inferred entries and explains the chip', () => {
		const container = mount_css_detail({
			name: 'A',
			kind: 'component',
			cssCustomProperties: [
				{ name: '--a', syntax: '<color>', sourceLine: 2, documented: true },
				{ name: '--b', fallback: '1px', sourceLine: 4 }
			]
		});
		const section = find_css_section(container);
		const legend = section.querySelector(':scope > p');
		assert.ok(legend, 'expected the legend line');
		assert.include(legend.textContent, 'inferred');
		assert.include(legend.textContent, '@cssprop');
		const entries = Array.from(section.querySelectorAll(':scope > section'));
		assert.strictEqual(entries.length, 2);
		assert.strictEqual(entries[0]!.querySelectorAll('.chip').length, 0);
		assert.strictEqual(entries[1]!.querySelector('.chip')?.textContent, 'inferred');
		assert.strictEqual(section.querySelector('.chip[title]'), null);
	});

	// a labeled list of names, the entries that get no row
	const to_name_list = (section: HTMLElement, label: string): Array<string> | undefined => {
		const list = Array.from(section.querySelectorAll(':scope > p')).find(
			(p) => p.querySelector('strong')?.textContent === label
		);
		return list && Array.from(list.querySelectorAll('code')).map((code) => code.textContent);
	};

	test('hooks get rows, and the rest list by name as local or reads', () => {
		const container = mount_css_detail({
			name: 'A',
			kind: 'component',
			cssCustomProperties: [
				{ name: '--a', sourceLine: 2, documented: true, setLocally: true },
				{ name: '--b', fallback: '1px', sourceLine: 4 },
				{ name: '--c', sourceLine: 5 },
				{ name: '--d', fallback: '2px', sourceLine: 6, setLocally: true },
				{ name: '--e', fallback: '3px', sourceLine: 7, nestedInFallback: true }
			]
		});
		const section = find_css_section(container);
		const rows = Array.from(section.querySelectorAll(':scope > section'));
		assert.deepEqual(to_signatures(section), ['--a', '--b']);
		// a documented hook the component sets itself is marked, beside the inferred one
		assert.deepEqual(
			rows.map((row) => Array.from(row.querySelectorAll('.chip')).map((chip) => chip.textContent)),
			[['local'], ['inferred']]
		);
		assert.deepEqual(to_name_list(section, 'local'), ['--d']);
		assert.deepEqual(to_name_list(section, 'reads'), ['--c', '--e']);
		// only the rows are addressable
		assert.deepEqual(
			Array.from(section.querySelectorAll('[id]')).map((el) => el.id),
			['A.--a', 'A.--b']
		);
	});

	test('a local chip or list explains itself in a note', () => {
		const container = mount_css_detail({
			name: 'A',
			kind: 'component',
			cssCustomProperties: [{ name: '--a', fallback: '1px', sourceLine: 2, setLocally: true }]
		});
		const section = find_css_section(container);
		assert.strictEqual(section.querySelectorAll(':scope > section').length, 0);
		const note = Array.from(section.querySelectorAll(':scope > p')).find((p) =>
			p.querySelector('.chip')
		);
		assert.ok(note, 'expected the local note');
		assert.strictEqual(
			note.textContent.replace(/\s+/g, ' ').trim(),
			'Properties marked local are set by the component itself, so a value from an ancestor is shadowed where the component sets it.'
		);
		assert.deepEqual(to_name_list(section, 'local'), ['--a']);
	});

	test('a registered hook is marked and its note names the rule', () => {
		const container = mount_css_detail({
			name: 'A',
			kind: 'component',
			cssCustomProperties: [
				{ name: '--a', syntax: '<color>', sourceLine: 2, documented: true, registered: true },
				{ name: '--b', fallback: '1px', sourceLine: 3, registered: true, notInherited: true }
			]
		});
		const section = find_css_section(container);
		const rows = Array.from(section.querySelectorAll(':scope > section'));
		assert.deepEqual(
			rows.map((row) => Array.from(row.querySelectorAll('.chip')).map((chip) => chip.textContent)),
			[['registered']]
		);
		const note = Array.from(section.querySelectorAll(':scope > p')).find((p) =>
			p.textContent.includes('@property')
		);
		assert.ok(note, 'expected the registered note');
		// registered `inherits: false`, a consumer's value never reaches it: a read
		assert.deepEqual(to_name_list(section, 'reads'), ['--b']);
	});

	test('the lists sort by name and skip a nested read a hook row shows', () => {
		const container = mount_css_detail({
			name: 'A',
			kind: 'component',
			cssCustomProperties: [
				{ name: '--z', fallback: 'var(--y)', sourceLine: 2 },
				{ name: '--y', sourceLine: 2, nestedInFallback: true },
				{ name: '--x_long', sourceLine: 3, nestedInFallback: true },
				{ name: '--c', sourceLine: 4 },
				{ name: '--b', sourceLine: 5, setLocally: true },
				{ name: '--a', sourceLine: 6, setLocally: true }
			]
		});
		const section = find_css_section(container);
		assert.deepEqual(to_name_list(section, 'local'), ['--a', '--b']);
		assert.deepEqual(to_name_list(section, 'reads'), ['--c', '--x_long']);
	});

	test('a component that only reads tokens lists them, with no rows and no notes', () => {
		const container = mount_css_detail({
			name: 'A',
			kind: 'component',
			cssCustomProperties: [
				{ name: '--a', sourceLine: 2 },
				{ name: '--b', sourceLine: 3, nestedInFallback: true }
			]
		});
		const section = find_css_section(container);
		assert.strictEqual(section.querySelectorAll(':scope > section').length, 0);
		assert.strictEqual(section.querySelectorAll('.chip').length, 0);
		assert.deepEqual(to_name_list(section, 'reads'), ['--a', '--b']);
		assert.strictEqual(to_name_list(section, 'local'), undefined);
	});

	test('a vocabulary sorts its names out, and own bare reads become hooks', () => {
		const container = mount_css_detail(
			{
				name: 'A',
				kind: 'component',
				cssCustomProperties: [
					{ name: '--shared', fallback: '1px', sourceLine: 2 },
					{ name: '--token_b', sourceLine: 3 },
					{ name: '--token_a', sourceLine: 4 },
					{ name: '--own', sourceLine: 5 },
					{ name: '--own_nested', sourceLine: 6, nestedInFallback: true },
					{ name: '--token_local', sourceLine: 7, setLocally: true },
					{ name: '--shared_documented', sourceLine: 8, documented: true }
				]
			},
			create_css_vocabulary(
				['--token_a', '--token_b', '--token_local'],
				['--shared', '--shared_documented']
			)
		);
		const section = find_css_section(container);
		assert.deepEqual(to_signatures(section), ['--own', '--shared_documented']);
		assert.deepEqual(to_name_list(section, 'shared hooks'), ['--shared']);
		assert.deepEqual(to_name_list(section, 'local'), ['--token_local']);
		assert.deepEqual(to_name_list(section, 'tokens'), ['--token_a', '--token_b']);
		assert.deepEqual(to_name_list(section, 'reads'), ['--own_nested']);
	});

	test('an empty list renders no section', () => {
		const container = mount_css_detail({ name: 'A', kind: 'component', cssCustomProperties: [] });
		const headings = Array.from(container.querySelectorAll('h4')).map((h) => h.textContent);
		assert.notInclude(headings, 'CSS custom properties');
	});
});

describe('DeclarationDetail deprecated and internal messages', () => {
	const messages = { deprecatedMessage: 'use `A`', internalMessage: 'for `A` only' };

	/** The text of each element that directly holds a link to `A`. */
	const get_linked_texts = (container: HTMLElement): Array<string | undefined> =>
		Array.from(
			container.querySelectorAll('a.declaration-link'),
			(a) => a.parentElement?.textContent
		);

	test("a declaration's render as mdz", () => {
		const container = mount_detail({ name: 'f', kind: 'function', ...messages }, ['A']);
		assert.deepEqual(get_linked_texts(container), ['use A', 'for A only']);
	});

	test("a member's render as mdz beside their chips", () => {
		const container = mount_detail(
			{
				name: 'C',
				kind: 'class',
				members: [{ name: 'm', kind: 'variable', typeSignature: 'string', ...messages }]
			},
			['A']
		);
		assert.deepEqual(get_linked_texts(container), ['use A', 'for A only']);
		assert.deepEqual(
			Array.from(
				container.querySelectorAll('a.declaration-link'),
				(a) => a.closest('.row')?.querySelector('.chip')?.textContent
			),
			['⚠️ deprecated', 'internal']
		);
	});
});
