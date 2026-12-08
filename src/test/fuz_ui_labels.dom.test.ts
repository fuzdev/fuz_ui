/**
 * @vitest-environment jsdom
 */

/**
 * The labels context reaches the components that read it, and a switch of
 * the locale its getter reads swaps their labels in place.
 *
 * @module
 */

import { describe, test, assert, afterEach, vi } from 'vitest';
import { flushSync } from 'svelte';

import { FUZ_UI_LABELS_EN, type FuzUiLabels } from '#lib/fuz_ui_labels.ts';
import type { DeclarationJsonInput } from 'svelte-docinfo/types.js';
import { Declaration } from '#lib/declaration.svelte.ts';
import type { Module } from '#lib/module.svelte.ts';
import LabelsHarness from './LabelsHarness.svelte';
import DeclarationDetailHarness from './DeclarationDetailHarness.svelte';
import { fake_library } from './library_test_helpers.ts';
import { ContextmenuState } from '#lib/contextmenu_state.svelte.ts';
import { mount_component, unmount_component, create_mouse_event } from './test_helpers.ts';

// ResizeObserver is not currently available in jsdom
class ResizeObserverMock {
	observe = vi.fn();
	unobserve = vi.fn();
	disconnect = vi.fn();
}
vi.stubGlobal('ResizeObserver', ResizeObserverMock);

/** Labels that name their key and values, so a test sees which label rendered. */
const LABELS_XX = Object.fromEntries(
	Object.keys(FUZ_UI_LABELS_EN).map((key) => [
		key,
		(params?: Record<string, unknown>) =>
			params ? `xx:${key}:${Object.values(params).join(',')}` : `xx:${key}`
	])
) as unknown as FuzUiLabels;

let mounted: { instance: any; container: HTMLElement } | null = null;

afterEach(async () => {
	if (mounted) {
		await unmount_component(mounted.instance, mounted.container);
		mounted = null;
	}
});

const mount_harness = (contextmenu?: ContextmenuState): HTMLElement => {
	mounted = mount_component(LabelsHarness as any, {
		labels_by_locale: { en: FUZ_UI_LABELS_EN, xx: LABELS_XX },
		contextmenu
	});
	flushSync();
	return mounted.container;
};

const switch_locale = (container: HTMLElement): void => {
	const button = container.querySelector('.switch-locale');
	assert(button instanceof HTMLButtonElement);
	button.dispatchEvent(create_mouse_event('click'));
	flushSync();
};

/** The text each probe reads, in render order. */
const read = (container: HTMLElement): Array<string | null> => [
	container.querySelector('.copy-to-clipboard')?.getAttribute('title') ?? null,
	container.querySelector('.hashlink')?.getAttribute('aria-label') ?? null,
	container.querySelector('.hue-input .preview')?.textContent?.trim().replace(/:$/, '') ?? null,
	container.querySelector('input[type="range"]')?.getAttribute('aria-label') ?? null,
	container.querySelectorAll('.radio-menu button')[1]?.getAttribute('title') ?? null
];

describe('fuz_ui_labels_context', () => {
	test('components read the labels set above them', () => {
		const container = mount_harness();
		assert.deepEqual(read(container), [
			'copy to clipboard',
			'link to this section',
			'hue',
			'hue',
			'select b'
		]);
	});

	test('a locale switch swaps the labels in place', () => {
		const container = mount_harness();
		const radio_button = container.querySelectorAll('.radio-menu button')[1];
		switch_locale(container);
		assert.deepEqual(read(container), [
			'xx:copy_to_clipboard',
			'xx:hashlink',
			'xx:hue',
			'xx:hue',
			'xx:select_option:xx-b'
		]);
		// `RadioMenu` keys by option, so the button survives its label changing
		assert.strictEqual(container.querySelectorAll('.radio-menu button')[1], radio_button);
		switch_locale(container);
		assert.deepEqual(read(container), [
			'copy to clipboard',
			'link to this section',
			'hue',
			'hue',
			'select b'
		]);
	});
});

describe('fuz_ui_labels_context in the context menu', () => {
	const open_failing = async (
		contextmenu: ContextmenuState,
		container: HTMLElement,
		message: string | undefined
	): Promise<Element> => {
		contextmenu.open(
			[
				{
					snippet: 'text' as const,
					props: {
						content: 'Run',
						icon: 'x',
						run: () => ({ ok: false as const, ...(message === undefined ? {} : { message }) })
					}
				}
			],
			100,
			200
		);
		flushSync();
		const entry = contextmenu.root_menu.items[0]!;
		assert.ok(!entry.is_menu);
		await contextmenu.activate(entry);
		flushSync();
		const item = container.querySelector('.contextmenu [role="menuitem"]');
		assert.ok(item);
		return item;
	};

	test('the menu label and a failed entry title read the labels', async () => {
		const contextmenu = new ContextmenuState();
		const container = mount_harness(contextmenu);
		switch_locale(container);
		const item = await open_failing(contextmenu, container, undefined);
		assert.strictEqual(
			container.querySelector('.contextmenu')?.getAttribute('aria-label'),
			'xx:contextmenu'
		);
		assert.strictEqual(item.getAttribute('title'), 'xx:contextmenu_error');
	});

	test('a failed entry with a message words it through the labels', async () => {
		const contextmenu = new ContextmenuState();
		const container = mount_harness(contextmenu);
		switch_locale(container);
		const item = await open_failing(contextmenu, container, 'boom');
		assert.strictEqual(item.getAttribute('title'), 'xx:contextmenu_error_message:boom');
	});
});

describe('fuz_ui_labels_context in DeclarationDetail', () => {
	const mount_detail = (labels: FuzUiLabels): HTMLElement => {
		const module = { path: 'A.ts', library: { pkg_json: { name: 'pkg' } } };
		const declaration = new Declaration(
			module as unknown as Module,
			{
				name: 'f',
				kind: 'function',
				typeSignature: '(a: A): R',
				parameters: [{ name: 'a', type: 'A', description: 'the input' }],
				returnType: 'R',
				returnDescription: 'the result',
				internalMessage: '',
				since: '1.0.0',
				seeAlso: ['g'],
				aliasOf: { module: 'b.ts', name: 'g' }
			} as unknown as DeclarationJsonInput
		);
		mounted = mount_component(DeclarationDetailHarness as any, {
			declaration,
			library: fake_library(),
			labels
		});
		flushSync();
		return mounted.container;
	};

	const mount_css = (labels: FuzUiLabels): HTMLElement => {
		const module = { path: 'A.svelte', library: { pkg_json: { name: 'pkg' } } };
		const declaration = new Declaration(
			module as unknown as Module,
			{
				name: 'A',
				kind: 'component',
				cssCustomProperties: [
					{ name: '--a', syntax: '<color>', sourceLine: 2, documented: true },
					{ name: '--b', fallback: '1px', sourceLine: 4 }
				]
			} as unknown as DeclarationJsonInput
		);
		mounted = mount_component(DeclarationDetailHarness as any, {
			declaration,
			library: fake_library(),
			labels
		});
		flushSync();
		return mounted.container;
	};

	const to_section_labels = (container: HTMLElement): Array<string> =>
		Array.from(container.querySelectorAll('h4')).map((h) => h.textContent);

	const to_chips = (container: HTMLElement): Array<string> =>
		Array.from(container.querySelectorAll('.chip')).map((c) => c.textContent.trim());

	test('section labels and chips read the labels set above them', async () => {
		const en = mount_detail(FUZ_UI_LABELS_EN);
		assert.deepEqual(to_section_labels(en), ['parameters', 'returns', 'since', 'see also']);
		assert.includeMembers(to_chips(en), ['internal', 'alias of g in b.ts']);
		assert.strictEqual(
			en.querySelector('.field-header .hashlink')?.getAttribute('aria-label'),
			'link to f.a'
		);
		await unmount_component(mounted!.instance, mounted!.container);
		mounted = null;

		const xx = mount_detail(LABELS_XX);
		assert.deepEqual(to_section_labels(xx), [
			'xx:api_parameters',
			'xx:api_returns',
			'xx:api_since',
			'xx:api_see_also'
		]);
		assert.includeMembers(to_chips(xx), ['xx:api_internal', 'xx:api_alias_of_module:g,b.ts']);
		assert.strictEqual(
			xx.querySelector('.field-header .hashlink')?.getAttribute('aria-label'),
			'xx:api_field_hashlink:f.a'
		);
	});

	test("the CSS note splits around its chip and code, in the label's order", async () => {
		const en = mount_css(FUZ_UI_LABELS_EN);
		const en_note = en.querySelector('section > p');
		assert.ok(en_note);
		assert.strictEqual(
			en_note.textContent.replace(/\s+/g, ' ').trim(),
			'Properties marked inferred are found by their var() fallback or @property rule, not documented with @cssprop.'
		);
		assert.strictEqual(en_note.querySelector('.chip')?.textContent, 'inferred');
		assert.deepEqual(
			Array.from(en_note.querySelectorAll('code')).map((c) => c.textContent),
			['var()', '@property', '@cssprop']
		);
		await unmount_component(mounted!.instance, mounted!.container);
		mounted = null;

		// a language that puts the slots in another order keeps each one's markup
		const reordered: FuzUiLabels = {
			...LABELS_XX,
			api_css_inferred_note: ({ inferred, var_fallback, property_rule, cssprop_tag }) =>
				`${cssprop_tag} | ${property_rule} | ${var_fallback} | ${inferred}`
		};
		const xx = mount_css(reordered);
		const xx_note = xx.querySelector('section > p');
		assert.ok(xx_note);
		assert.strictEqual(
			xx_note.textContent.replace(/\s+/g, ' ').trim(),
			'@cssprop | @property | var() | xx:api_inferred'
		);
		assert.deepEqual(
			Array.from(xx_note.querySelectorAll('code')).map((c) => c.textContent),
			['@cssprop', '@property', 'var()']
		);
		assert.strictEqual(xx_note.querySelector('.chip')?.textContent, 'xx:api_inferred');
	});
});
