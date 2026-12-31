// @vitest-environment jsdom

import { describe, test, assert, afterEach } from 'vitest';
import { flushSync } from 'svelte';

import HueInput from '#lib/HueInput.svelte';
import { mount_component, unmount_component } from './test_helpers.ts';
import { stub_rect } from './placement_test_helpers.ts';

let mounted: ReturnType<typeof mount_component> | null = null;

afterEach(async () => {
	if (mounted) await unmount_component(mounted.instance, mounted.container);
	mounted = null;
});

describe('HueInput number field', () => {
	test('takes a fraction', () => {
		mounted = mount_component(HueInput, {});
		const input = mounted.container.querySelector<HTMLInputElement>('.hue')!;
		input.value = '12.5';
		input.dispatchEvent(new Event('input', { bubbles: true }));
		flushSync();
		assert.isTrue(input.validity.valid);
		assert.equal(
			mounted.container.querySelector<HTMLElement>('.hue-input')!.style.getPropertyValue('--hue'),
			'12.5'
		);
	});
});

describe('HueInput strip', () => {
	// the pointer's position is rounded and the strip's edges aren't
	test.each([
		[100, 0],
		[100.5 + 90, 90],
		[461, 359]
	])('a click at %s sets the hue to %s', (clientX, expected) => {
		mounted = mount_component(HueInput, {});
		const strip = mounted.container.querySelector<HTMLElement>('.minimap')!;
		stub_rect(strip, { top: 0, left: 100.5, width: 360, height: 20 });
		strip.dispatchEvent(new MouseEvent('click', { clientX, bubbles: true }));
		flushSync();
		assert.equal(
			mounted.container.querySelector<HTMLInputElement>('.hue')!.value,
			String(expected)
		);
	});
});
