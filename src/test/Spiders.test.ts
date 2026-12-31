// @vitest-environment jsdom

import { describe, test, assert, afterEach } from 'vitest';
import { flushSync } from 'svelte';
import { SvelteMap } from 'svelte/reactivity';

import Spiders from '#lib/Spiders.svelte';
import { mount_component, unmount_component } from './test_helpers.ts';

describe('Spiders', () => {
	let mounted: ReturnType<typeof mount_component> | undefined;

	afterEach(async () => {
		if (mounted) await unmount_component(mounted.instance, mounted.container);
		mounted = undefined;
	});

	test('renders a spider per color, equal ones included', () => {
		mounted = mount_component(Spiders, { colors: ['red', 'red', 'blue'], seed: 1 });
		assert.strictEqual(mounted.container.querySelectorAll('svg').length, 3);
	});

	test('a seed fixes the order and the rotations, also when the colors change', () => {
		const props = new SvelteMap([['colors', ['red', 'green', 'blue']]]);
		mounted = mount_component(Spiders, {
			get colors() {
				return props.get('colors')!;
			},
			seed: 1
		});
		const { container } = mounted;
		const initial = container.innerHTML;
		props.set('colors', ['red']);
		flushSync();
		assert.notStrictEqual(container.innerHTML, initial);
		props.set('colors', ['red', 'green', 'blue']);
		flushSync();
		assert.strictEqual(container.innerHTML, initial);
	});
});
