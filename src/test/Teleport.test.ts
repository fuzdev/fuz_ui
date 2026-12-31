// @vitest-environment jsdom

import { describe, test, assert, afterEach } from 'vitest';
import { createRawSnippet, flushSync } from 'svelte';
import { SvelteMap } from 'svelte/reactivity';

import Teleport from '#lib/Teleport.svelte';
import { mount_component, unmount_component } from './test_helpers.ts';

let mounted: ReturnType<typeof mount_component> | null = null;

afterEach(async () => {
	if (mounted) await unmount_component(mounted.instance, mounted.container);
	mounted = null;
});

describe('Teleport', () => {
	test('state that `onmove` reads does not move it again', () => {
		const state = new SvelteMap([['a', 1]]);
		const to = document.createElement('div');
		let moves = 0;
		mounted = mount_component(Teleport as any, {
			to,
			onmove: () => {
				moves++;
				state.get('a');
			},
			children: createRawSnippet(() => ({ render: () => '<p>hi</p>' }))
		});
		flushSync();
		assert.strictEqual(to.textContent.trim(), 'hi');
		assert.strictEqual(moves, 1);
		state.set('a', 2);
		flushSync();
		assert.strictEqual(moves, 1);
	});
});
