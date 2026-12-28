/**
 * Server-render tests for `Tabs` and `Tab`: the selection and `aria-current`
 * the prerendered page ships before hydration, and the bar's semantics.
 *
 * @module
 */

import { describe, test, assert, vi, beforeEach } from 'vitest';
import { render } from 'svelte/server';

const app_state = vi.hoisted(() => ({ page: { url: new URL('https://fuz.dev/') } }));
vi.mock('$app/state', () => app_state);

import TabsHarness from './TabsHarness.svelte';

const render_tabs = (props: Record<string, unknown>): string =>
	render(TabsHarness, { props: props as any }).body;

/** Whether the one tab rendered is selected, and whether it's marked as the current page. */
const render_tab = (tab: Record<string, unknown>): { selected: boolean; current: boolean } => {
	const html = render_tabs({ tabs: [{ text: 'a', ...tab }] });
	return {
		selected: /<span class="tab[^"]*\bselected\b/.test(html),
		current: html.includes('aria-current="page"')
	};
};

beforeEach(() => {
	app_state.page.url = new URL('https://fuz.dev/c/porch/members');
});

describe('Tab selection', () => {
	const cases: Array<
		[label: string, tab: Record<string, unknown>, selected: boolean, current: boolean]
	> = [
		['its own page', { href: '/c/porch/members' }, true, true],
		['a page beneath it', { href: '/c/porch' }, true, false],
		['a page beneath it, exact', { href: '/c/porch', exact: true }, false, false],
		['its own page, exact', { href: '/c/porch/members', exact: true }, true, true],
		['another page', { href: '/c/porch/settings' }, false, false],
		['a relative href, as `resolve` returns on the server', { href: './members' }, true, true],
		['selected elsewhere', { href: '/c/porch/settings', selected: true }, true, false],
		['deselected on its own page', { href: '/c/porch/members', selected: false }, false, false],
		['deselected above the page', { href: '/c/porch', selected: false }, false, false]
	];
	test.each(cases)('%s', (_label, tab, selected, current) => {
		assert.deepEqual(render_tab(tab), { selected, current });
	});
});

describe('Tabs', () => {
	test('a named `nav` of links, with no ARIA tab roles', () => {
		const html = render_tabs({
			label: 'porch pages',
			id: 'strip',
			class: 'mb_md',
			tabs: [
				{ text: 'a', href: '/a' },
				{ text: 'b', href: '/b' }
			]
		});
		const nav = /<nav[^>]*>/.exec(html)?.[0];
		assert.ok(nav);
		assert.include(nav, 'aria-label="porch pages"');
		assert.include(nav, 'id="strip"');
		assert.match(nav, /class="tabs [^"]*\bmb_md\b/);
		// nothing is measured yet, so CSS alone fades the end of a long bar
		assert.match(nav, /\bunmeasured\b/);
		assert.notMatch(nav, /\bhidden-/);
		assert.notInclude(html, 'role=');
		assert.strictEqual(html.match(/<a /g)?.length, 2);
		assert.notInclude(html, '<button');
	});

	test('attributes go on the link', () => {
		const html = render_tabs({
			tabs: [{ text: 'a', href: '/a', title: 'the a page', class: 'text_50', preview: true }]
		});
		const link = /<a [^>]*>/.exec(html)?.[0];
		assert.ok(link);
		assert.include(link, 'title="the a page"');
		assert.match(link, /class="tab-link text_50\b/);
		assert.match(html, /<span class="tab[^"]*\bpreview\b/);
	});

	test('a link gets no description of its own', () => {
		const html = render_tabs({ tabs: [{ text: 'a long name', href: '/a' }] });
		assert.notInclude(html, 'aria-');
	});

	test('a close button is named once, by its label or the default text', () => {
		const html = render_tabs({
			tabs: [
				{ text: 'a', href: '/a', onclose: () => {}, close_label: 'close a' },
				{ text: 'b', href: '/b', onclose: () => {} }
			]
		});
		const buttons = html.match(/<button[^>]*>/g);
		assert.ok(buttons);
		assert.strictEqual(buttons.length, 2);
		assert.include(buttons[0], 'aria-label="close a"');
		assert.include(buttons[1], 'aria-label="close"');
		assert.notInclude(html, ' title=');
	});
});
