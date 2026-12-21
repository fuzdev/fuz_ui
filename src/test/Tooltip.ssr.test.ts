/**
 * Server-render tests for `Tooltip`: it renders hidden, with its role and an
 * id for the trigger's ARIA reference, as a `<span>` that an open `<p>`
 * survives.
 *
 * @module
 */

import { test, assert } from 'vitest';
import { createRawSnippet } from 'svelte';
import { render } from 'svelte/server';

import Tooltip from '#lib/Tooltip.svelte';
import { TooltipState } from '#lib/tooltip_state.svelte.ts';

/** The rendered markup without Svelte's hydration comments. */
const render_tooltip = (props: Record<string, unknown>): string =>
	render(Tooltip, { props: { tooltip: new TooltipState(), ...props } as any }).body
		.replace(/<!--.*?-->/g, '')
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
