/**
 * Server-render tests for `PopoverButton`: its markup inside a `<p>` survives
 * the HTML parser, which closes an open paragraph at a block start tag (a
 * `<div>`, say) and would leave hydration mismatched. The popover's content
 * renders only while open, so on the server only the button matters.
 *
 * @module
 */

import { test, assert } from 'vitest';
import { createRawSnippet } from 'svelte';
import { render } from 'svelte/server';

import PopoverButton from '#lib/PopoverButton.svelte';
import ConfirmButton from '#lib/ConfirmButton.svelte';

/**
 * The start tags that close an open `<p>`, from the HTML parsing spec's
 * "in body" insertion mode.
 */
const P_CLOSING_TAGS = [
	'address',
	'article',
	'aside',
	'blockquote',
	'center',
	'dd',
	'details',
	'dialog',
	'dir',
	'div',
	'dl',
	'dt',
	'fieldset',
	'figcaption',
	'figure',
	'footer',
	'form',
	'h1',
	'h2',
	'h3',
	'h4',
	'h5',
	'h6',
	'header',
	'hgroup',
	'hr',
	'li',
	'listing',
	'main',
	'menu',
	'nav',
	'ol',
	'p',
	'plaintext',
	'pre',
	'search',
	'section',
	'summary',
	'table',
	'ul',
	'xmp'
];

const P_CLOSING_TAG_PATTERN = new RegExp(`<(${P_CLOSING_TAGS.join('|')})[\\s>/]`, 'i');

const assert_safe_in_paragraph = (body: string): void => {
	const match = P_CLOSING_TAG_PATTERN.exec(body);
	assert.equal(match?.[0], undefined, `markup that closes a <p>: ${body}`);
};

const popover_content = createRawSnippet(() => ({ render: () => '<div>content</div>' }));
const children = createRawSnippet(() => ({ render: () => '<span>open</span>' }));

test('PopoverButton renders nothing that closes a <p>', () => {
	const { body } = render(PopoverButton, { props: { popover_content, children } });
	assert.include(body, '<button');
	assert_safe_in_paragraph(body);
});

test('PopoverButton renders the button alone, with no wrapper', () => {
	const { body } = render(PopoverButton, { props: { popover_content, children } });
	// Svelte's hydration comments aside
	const markup = body.replace(/<!--.*?-->/g, '').trim();
	assert.match(markup, /^<button[^>]*><span>open<\/span><\/button>$/);
});

test('ConfirmButton renders nothing that closes a <p>', () => {
	const { body } = render(ConfirmButton, { props: { onconfirm: () => {}, label: 'delete' } });
	assert.include(body, '<button');
	assert_safe_in_paragraph(body);
});
