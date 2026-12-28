/**
 * Server-render tests that a component which adds classes of its own takes a `class` in each form
 * Svelte does, arrays and objects included, and keeps one it would add itself but for a prop.
 *
 * @module
 */

import { readdirSync, readFileSync } from 'node:fs';
import { describe, test, assert, vi } from 'vitest';
import { createRawSnippet } from 'svelte';
import { render } from 'svelte/server';

import Alert from '#lib/Alert.svelte';
import AppShell from '#lib/AppShell.svelte';
import Breadcrumb from '#lib/Breadcrumb.svelte';
import Card from '#lib/Card.svelte';
import ColumnLayout from '#lib/ColumnLayout.svelte';
import CopyToClipboard from '#lib/CopyToClipboard.svelte';
import DeclarationLink from '#lib/DeclarationLink.svelte';
import Dialog from '#lib/Dialog.svelte';
import DocsContent from '#lib/DocsContent.svelte';
import DocsFooter from '#lib/DocsFooter.svelte';
import DocsList from '#lib/DocsList.svelte';
import DocsMenu from '#lib/DocsMenu.svelte';
import DocsMenuHeader from '#lib/DocsMenuHeader.svelte';
import DocsPageLinks from '#lib/DocsPageLinks.svelte';
import DocsTertiaryNav from '#lib/DocsTertiaryNav.svelte';
import EcosystemLinksPanel from '#lib/EcosystemLinksPanel.svelte';
import GithubLink from '#lib/GithubLink.svelte';
import Glyph from '#lib/Glyph.svelte';
import Hashlink from '#lib/Hashlink.svelte';
import HueInput from '#lib/HueInput.svelte';
import LibrarySummary from '#lib/LibrarySummary.svelte';
import MdnLink from '#lib/MdnLink.svelte';
import MenuLink from '#lib/MenuLink.svelte';
import ModuleLink from '#lib/ModuleLink.svelte';
import PasteFromClipboard from '#lib/PasteFromClipboard.svelte';
import PendingAnimation from '#lib/PendingAnimation.svelte';
import PendingButton from '#lib/PendingButton.svelte';
import RadioGroup from '#lib/RadioGroup.svelte';
import { SidebarState } from '#lib/sidebar_state.svelte.ts';
import Spiders from '#lib/Spiders.svelte';
import Splitter from '#lib/Splitter.svelte';
import StyleVariableButton from '#lib/StyleVariableButton.svelte';
import Svg from '#lib/Svg.svelte';
import Tabs from '#lib/Tabs.svelte';
import ThemeInput from '#lib/ThemeInput.svelte';
import TomeContent from '#lib/TomeContent.svelte';
import TomeLink from '#lib/TomeLink.svelte';
import DialogHarness from './DialogHarness.svelte';
import DocsPageHarness from './DocsPageHarness.svelte';
import { create_test_tome } from './docs_test_helpers.ts';
import { create_test_library, fake_library } from './library_test_helpers.ts';

vi.mock('$app/state', () => ({ page: { url: new URL('https://fuz.test/docs') } }));
vi.mock('$app/navigation', () => ({ afterNavigate: () => {} }));
vi.mock('$app/paths', () => ({ resolve: (path: string) => path }));

const children = createRawSnippet(() => ({ render: () => '<b>content</b>' }));
const library = create_test_library();

const cases: Array<[name: string, Component: any, own: string, props: Record<string, unknown>]> = [
	['Alert', Alert, 'alert panel', { children }],
	['Alert as a button', Alert, 'alert', { children, onclick: () => {} }],
	['Breadcrumb', Breadcrumb, 'breadcrumb', {}],
	['ColumnLayout', ColumnLayout, 'column-layout', { aside: children, children }],
	['DocsContent', DocsContent, 'width_atmost_md', { tomes: [], library }],
	['DocsFooter', DocsFooter, 'box', {}],
	['DocsMenu', DocsMenu, 'docs-list docs-menu', { tomes: [] }],
	['DocsMenuHeader', DocsMenuHeader, 'mb_sm', { children }],
	['DocsPageLinks', DocsPageLinks, 'docs-list docs-page-links margin', {}],
	[
		'DocsTertiaryNav',
		DocsTertiaryNav,
		'docs-tertiary-nav unstyled',
		{ tomes: [], tomes_by_slug: new Map() }
	],
	['EcosystemLinksPanel', EcosystemLinksPanel, 'panel p_lg', {}],
	['GithubLink', GithubLink, 'github-link white-space:nowrap', { path: 'fuzdev/fuz_ui' }],
	[
		'Glyph',
		Glyph,
		'glyph inline-block text-align:center line-height:1 white-space:nowrap font-weight:400',
		{ glyph: 'g' }
	],
	['Hashlink', Hashlink, 'hashlink', { fragment: 'a' }],
	['HueInput', HueInput, 'hue-input', {}],
	['LibrarySummary', LibrarySummary, 'library-summary', { library }],
	['MdnLink', MdnLink, 'mdn-link white-space:nowrap', { path: 'Web/API' }],
	['PasteFromClipboard', PasteFromClipboard, 'paste-from-clipboard', { onclipboardtext: () => {} }],
	[
		'RadioGroup',
		RadioGroup,
		'radio-group',
		{ label: 'a', options: ['a'], value: 'a', option_label: (option: string) => option }
	],
	['Spiders', Spiders, 'spiders', {}],
	['ThemeInput', ThemeInput, 'theme-input unstyled', {}],
	[
		'TomeContent',
		TomeContent,
		'tome-content width_atmost_md mb_xl9',
		{ tome: create_test_tome('a'), children }
	]
];

// each of these has the class `chip` when none is passed
const chip_cases: typeof cases = [
	['DeclarationLink', DeclarationLink, 'declaration-link', { name: 'a' }],
	['ModuleLink', ModuleLink, 'module-link', { module_path: 'z.ts' }],
	['TomeLink', TomeLink, 'tome-link', { slug: 'a' }]
];

// classes the component adds for a state it isn't in here, which are `false` in its class object
const flag_cases: Array<
	[name: string, Component: any, flags: string, props: Record<string, unknown>]
> = [
	[
		'AppShell',
		AppShell,
		'narrow-open wide-open',
		{ sidebar: children, children, sidebar_state: new SidebarState({ enabled: () => false }) }
	],
	['Card', Card, 'link selected', { children }],
	[
		'CopyToClipboard',
		CopyToClipboard,
		'copied failed icon_button palette_c',
		{ text: 'a', children }
	],
	['Dialog', Dialog, 'align-top', { children }],
	['DocsList', DocsList, 'margin', { children, margin: false }],
	['MenuLink', MenuLink, 'selected', { href: '/other' }],
	['PendingAnimation', PendingAnimation, 'running', { running: false }],
	['PendingButton', PendingButton, 'pending', { pending: false, children }],
	[
		'Splitter',
		Splitter,
		'dragging pane-after splitter-horizontal',
		{ label: 'a', size: 1, min: 0, max: 2, pane: 'before', onresize: () => {} }
	],
	[
		'StyleVariableButton',
		StyleVariableButton,
		'inline plain',
		{ name: 'space_md', inline: false, plain: false }
	],
	['Svg', Svg, 'inline', { data: { paths: [] }, inline: false }],
	['Tabs', Tabs, 'hidden-end hidden-start', { label: 'a', children }]
];

const to_classes = (value: string): Array<string> => value.split(' ').filter(Boolean).sort();

/** The classes of the first element rendered, sorted, without Svelte's scoping class. */
const render_classes = (Component: any, props: Record<string, unknown>): Array<string> => {
	const library_prop = Component === DeclarationLink ? fake_library(['a']) : library;
	const { body } = render(DocsPageHarness, { props: { Component, props, library: library_prop } });
	const tag = /<[a-z][^>]*>/.exec(body)?.[0];
	assert.ok(tag);
	const classes = to_classes(/ class="([^"]*)"/.exec(tag)?.[1] ?? '');
	return classes.filter((c) => !c.startsWith('svelte-'));
};

describe('a class passed to a component', () => {
	describe.each([...cases, ...chip_cases])('%s', (name, Component, own, props) => {
		test.each([
			['a string', 'c d', 'c d'],
			['an array with an object', ['c', { d: true, e: false }], 'c d'],
			['none', undefined, undefined]
		])('%s', (_form, value, added) => {
			const default_class = chip_cases.some(([chip_name]) => chip_name === name) ? 'chip' : '';
			assert.deepEqual(
				render_classes(Component, { ...props, class: value }),
				to_classes(`${own} ${added ?? default_class}`)
			);
		});
	});

	test.each(flag_cases)(
		'%s keeps one named as a class it leaves off',
		(_name, Component, flags, props) => {
			const own = render_classes(Component, props);
			for (const flag of to_classes(flags)) assert.notInclude(own, flag);
			assert.deepEqual(
				render_classes(Component, { ...props, class: flags }),
				to_classes(`${own.join(' ')} ${flags}`)
			);
		}
	);

	// a `false` in a class object removes the class from everything before it
	test('no component puts its own class object after a class it was passed', () => {
		const offenders: Array<string> = [];
		let passed_count = 0;
		for (const file of readdirSync('src/lib').filter((f) => f.endsWith('.svelte'))) {
			for (const [, value] of readFileSync(`src/lib/${file}`, 'utf8').matchAll(
				/class=\{\[(.*?)\]\}/gsu
			)) {
				const passed = /\b\w+\??\.class\b|\bclass_\w+/u.exec(value!);
				if (!passed) continue;
				passed_count++;
				if (value!.slice(passed.index).includes('{')) offenders.push(`${file}: ${value}`);
			}
		}
		assert.isAbove(passed_count, 0);
		assert.isEmpty(offenders);
	});

	test('DialogContent keeps one named as a class it leaves off', () => {
		const to_body = (content_props: Record<string, unknown>): string =>
			render(DialogHarness, { props: { content_props: { pane: false, ...content_props } } }).body;
		assert.notMatch(to_body({}), / class="[^"]*\bpane\b/);
		assert.match(to_body({ class: 'pane' }), / class="[^"]*\bpane\b/);
	});

	test("Card's a_attrs keeps one named as a class it leaves off", () => {
		assert.include(
			render_classes(Card, { children, href: '/other', a_attrs: { class: 'selected' } }),
			'selected'
		);
	});

	test.each([
		['button_attrs', 'alert c d', { onclick: () => {} }],
		['div_attrs', 'alert panel c d', {}]
	])("Alert's %s", (name, expected, props) => {
		const attrs = { class: [{ d: true, e: false }] };
		assert.deepEqual(
			render_classes(Alert, { ...props, children, class: 'c', [name]: attrs }),
			to_classes(expected)
		);
	});
});
