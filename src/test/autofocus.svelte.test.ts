// @vitest-environment jsdom

import { test, assert } from 'vitest';
import { flushSync } from 'svelte';

import { autofocus } from '#lib/autofocus.svelte.ts';
import { read_state_on } from './test_helpers.ts';

test('autofocus focuses once, whatever state a page listener reads', () => {
	const state = read_state_on('focusin');
	const input = document.createElement('input');
	const other = document.createElement('button');
	document.body.append(input, other);
	const cleanup = $effect.root(() => {
		$effect(() => autofocus()(input));
	});
	flushSync();
	assert.strictEqual(document.activeElement, input);
	other.focus();
	state.change();
	assert.strictEqual(document.activeElement, other);
	cleanup();
	state.stop();
	input.remove();
	other.remove();
});
