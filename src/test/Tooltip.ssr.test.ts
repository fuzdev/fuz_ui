/**
 * Server-render tests for `Tooltip`, which renders hidden, with its role and
 * an id for the trigger's ARIA reference, as a `<span>` that an open `<p>`
 * survives, and for the `tooltip` props, whose text is in the markup.
 *
 * @module
 */

import { test, assert } from 'vitest';
import { createRawSnippet } from 'svelte';
import { render } from 'svelte/server';

import Tooltip from '#lib/Tooltip.svelte';
import { TooltipState } from '#lib/tooltip_state.svelte.ts';
import TooltipPropsHarness from './TooltipPropsHarness.svelte';

/** The rendered markup without Svelte's hydration comments. */
const render_tooltip = (props: Record<string, unknown>): string =>
	render(Tooltip, { props: { tooltip: new TooltipState(), ...props } as any })
		.body.replace(/<!--.*?-->/g, '')
		.trim();

test('renders a hidden tooltip with its text', () => {
	const markup = render_tooltip({ text: 'saves the draft' });
	assert.match(markup, /^<span[^>]*>saves the draft<\/span>$/);
	assert.match(markup, /\srole="tooltip"/);
	assert.match(markup, /\spopover="manual"/);
	assert.match(markup, /\shidden(=""|[\s>])/);
	assert.match(markup, /\sid="[^"]+"/);
});

test('renders children in place of text', () => {
	const children = createRawSnippet(() => ({ render: () => '<kbd>ctrl</kbd>' }));
	const markup = render_tooltip({ children, text: 'unused' });
	assert.include(markup, '<kbd>ctrl</kbd>');
	assert.notInclude(markup, 'unused');
});

test('keeps an id and classes of its own', () => {
	const markup = render_tooltip({ text: 'copy', id: 'copy_tooltip', class: 'width_atmost_sm' });
	assert.match(markup, /\sid="copy_tooltip"/);
	assert.match(markup, /class="[^"]*tooltip[^"]*width_atmost_sm/);
});

test('renders only a span, which an open <p> survives', () => {
	const markup = render_tooltip({ text: 'copy' });
	assert.deepStrictEqual(markup.match(/<[a-z]+/g), ['<span']);
});

test('the tooltip props render the text on the element, and nothing of the attachment', () => {
	const described = render(TooltipPropsHarness, { props: { text: 'saves the draft' } }).body;
	assert.match(described, /<button[^>]*class="spread"[^>]*aria-description="saves the draft"/);
	assert.notMatch(described, /Symbol|\[object|role="tooltip"/);

	const named = render(TooltipPropsHarness, { props: { text: 'copy', label: true } }).body;
	assert.match(named, /<button[^>]*class="spread"[^>]*aria-label="copy"/);
	assert.notMatch(named, /aria-description/);
});

test('the tooltip props render the first text of a function', () => {
	const markup = render(TooltipPropsHarness, { props: { text_fn: () => 'from a function' } }).body;
	assert.match(markup, /aria-description="from a function"/);
});

test("an attribute of the element's own after the spread wins", () => {
	const markup = render(TooltipPropsHarness, { props: { text: 'copy' } }).body;
	assert.match(markup, /<button[^>]*class="own"[^>]*aria-label="mine"/);
});
