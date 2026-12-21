/**
 * Server-render tests for `CopyToClipboard` and `PasteFromClipboard`: each
 * shows its `title` as a tooltip, so the text is on the button as its name
 * or its description and never as the `title` attribute.
 *
 * @module
 */

import { describe, test, assert } from 'vitest';
import { createRawSnippet } from 'svelte';
import { render } from 'svelte/server';

import CopyToClipboard from '#lib/CopyToClipboard.svelte';
import PasteFromClipboard from '#lib/PasteFromClipboard.svelte';

/** The opening tag of the rendered button. */
const render_button_tag = (Component: any, props: Record<string, unknown>): string => {
	const tag = /<button[^>]*>/.exec(render(Component, { props }).body)?.[0];
	assert.ok(tag);
	return tag;
};

const text_children = createRawSnippet(() => ({ render: () => '<span>copy the link</span>' }));

describe('CopyToClipboard', () => {
	test('icon-only, the default text names it', () => {
		const tag = render_button_tag(CopyToClipboard, { text: 'a' });
		assert.include(tag, 'aria-label="copy to clipboard"');
		assert.notInclude(tag, 'aria-description');
		assert.notInclude(tag, ' title=');
	});

	test('icon-only, a title names it', () => {
		const tag = render_button_tag(CopyToClipboard, { text: 'a', title: 'copy the link' });
		assert.include(tag, 'aria-label="copy the link"');
		assert.notInclude(tag, ' title=');
	});

	test('with children, the content names it and the title describes it', () => {
		const tag = render_button_tag(CopyToClipboard, {
			text: 'a',
			title: 'to your clipboard',
			children: text_children
		});
		assert.include(tag, 'aria-description="to your clipboard"');
		assert.notInclude(tag, 'aria-label');
		assert.notInclude(tag, ' title=');
	});

	test('an attribute of its own still wins', () => {
		const tag = render_button_tag(CopyToClipboard, { text: 'a', 'aria-label': 'mine' });
		assert.include(tag, 'aria-label="mine"');
		assert.notInclude(tag, 'copy to clipboard');
	});
});

describe('PasteFromClipboard', () => {
	test('the default text describes it, its content naming it', () => {
		const tag = render_button_tag(PasteFromClipboard, { onclipboardtext: () => {} });
		assert.include(tag, 'aria-description="paste from clipboard"');
		assert.notInclude(tag, 'aria-label');
		assert.notInclude(tag, ' title=');
	});

	test('a title describes it', () => {
		const tag = render_button_tag(PasteFromClipboard, {
			onclipboardtext: () => {},
			title: 'paste the key'
		});
		assert.include(tag, 'aria-description="paste the key"');
	});
});
