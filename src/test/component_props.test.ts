/**
 * Type tests for the attributes that components set themselves, which their props refuse, and
 * for the names they require. The typecheck is what fails: an unused `@ts-expect-error` is an
 * error.
 *
 * @module
 */

import { createRawSnippet, type ComponentProps } from 'svelte';
import { test, assert } from 'vitest';

import type Alert from '#lib/Alert.svelte';
import type { ContextmenuParams } from '#lib/contextmenu_state.svelte.ts';
import type Dialog from '#lib/Dialog.svelte';
import type MenuLink from '#lib/MenuLink.svelte';
import type Sparkline from '#lib/Sparkline.svelte';
import type Splitter from '#lib/Splitter.svelte';
import type Tabs from '#lib/Tabs.svelte';

const children = createRawSnippet(() => ({ render: () => '<p></p>' }));

test('an attribute that would be dropped or do harm is refused', () => {
	const props = [
		// @ts-expect-error -- an alert is no button
		{ children, onclick: () => {} } satisfies ComponentProps<typeof Alert>,
		// @ts-expect-error -- an open `dialog` can't become modal
		{ children, open: true } satisfies ComponentProps<typeof Dialog>,
		// @ts-expect-error -- `selected` controls it
		{ href: '/', 'aria-current': 'step' } satisfies ComponentProps<typeof MenuLink>,
		// @ts-expect-error -- `label` is the name
		{ values: [1], 'aria-label': 'load' } satisfies ComponentProps<typeof Sparkline>,
		// @ts-expect-error -- set with `label`
		{ values: [1], 'aria-hidden': true } satisfies ComponentProps<typeof Sparkline>,
		// @ts-expect-error -- set with `label`
		{ values: [1], role: 'img' } satisfies ComponentProps<typeof Sparkline>,
		// @ts-expect-error -- set from `width` and `height`
		{ values: [1], viewBox: '0 0 1 1' } satisfies ComponentProps<typeof Sparkline>
	];
	assert.lengthOf(props, 7);
});

test("a contextmenu param's icon is an `SvgData`, a string, or none", () => {
	const icon = { paths: [{ d: 'M0 0' }] };
	const run = () => {};
	const params: Array<ContextmenuParams> = [
		{ snippet: 'link', props: { href: '/', icon } },
		{ snippet: 'link', props: { href: '/', icon: 'a' } },
		{ snippet: 'text', props: { label: 'a', icon, run } },
		{ snippet: 'text', props: { label: 'a', run } }
	];
	assert.lengthOf(params, 4);
});

test('`Splitter` and `Tabs` take a `label` or an `aria-labelledby`, and require one', () => {
	const splitter = {
		size: 1,
		min: 0,
		max: 2,
		pane: 'before' as const,
		onresize: () => {}
	};
	const props = [
		{ ...splitter, label: 'x' } satisfies ComponentProps<typeof Splitter>,
		{ ...splitter, 'aria-labelledby': 'x' } satisfies ComponentProps<typeof Splitter>,
		// @ts-expect-error -- no name
		splitter satisfies ComponentProps<typeof Splitter>,
		{ children, label: 'x' } satisfies ComponentProps<typeof Tabs>,
		{ children, 'aria-labelledby': 'x' } satisfies ComponentProps<typeof Tabs>,
		// @ts-expect-error -- no name
		{ children } satisfies ComponentProps<typeof Tabs>
	];
	assert.lengthOf(props, 6);
});
