/**
 * Tests for what `ConfirmButton` renders on the server: its trigger merges a
 * tooltip's props with the consumer's for a component.
 *
 * @module
 */

import { describe, test, assert } from 'vitest';
import { render } from 'svelte/server';

import ConfirmButton from '#lib/ConfirmButton.svelte';

const render_button = (props: Record<string, unknown> = {}): string =>
	render(ConfirmButton, { props: { onconfirm: () => {}, title: 'delete item', ...props } }).body;

describe('ConfirmButton SSR', () => {
	test('the title names an icon-only trigger', () => {
		assert.include(render_button(), 'aria-label="delete item"');
	});

	test('an aria-label wins, and one passed as undefined does not', () => {
		const own = render_button({ 'aria-label': 'mine' });
		assert.include(own, 'aria-label="mine"');
		assert.notInclude(own, 'aria-label="delete item"');
		assert.include(render_button({ 'aria-label': undefined }), 'aria-label="delete item"');
	});

	test('the title describes a trigger with a label', () => {
		assert.include(render_button({ label: 'delete' }), 'aria-description="delete item"');
	});

	test('a title that repeats the label describes nothing', () => {
		assert.notInclude(render_button({ label: 'Delete item' }), 'aria-description');
	});
});
