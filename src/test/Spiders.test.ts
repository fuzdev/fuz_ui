// @vitest-environment jsdom

import { describe, test, assert, afterEach } from 'vitest';

import Spiders from '#lib/Spiders.svelte';
import { mount_component, unmount_component } from './test_helpers.ts';

describe('Spiders', () => {
	let mounted: ReturnType<typeof mount_component> | undefined;

	afterEach(async () => {
		if (mounted) await unmount_component(mounted.instance, mounted.container);
		mounted = undefined;
	});

	test('renders a spider per color, equal ones included', () => {
		mounted = mount_component(Spiders, { spiders: ['red', 'red', 'blue'], seed: 1 });
		assert.strictEqual(mounted.container.querySelectorAll('svg').length, 3);
	});
});
