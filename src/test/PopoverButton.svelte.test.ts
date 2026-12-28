/**
 * @vitest-environment jsdom
 */
import { describe, test, assert, afterEach, beforeAll, afterAll } from 'vitest';
import { flushSync } from 'svelte';

import type { Popover } from '#lib/popover.svelte.ts';
import type { Alignment, Position } from '#lib/position_helpers.ts';
import PopoverButtonHarness from './PopoverButtonHarness.svelte';
import { mount_component, stub_animate, unmount_component } from './test_helpers.ts';

let unstub_animate: () => void;
beforeAll(() => {
	unstub_animate = stub_animate();
});
afterAll(() => unstub_animate());

let mounted: { instance: any; container: HTMLElement } | null = null;

afterEach(async () => {
	if (mounted) {
		await unmount_component(mounted.instance, mounted.container);
		mounted = null;
	}
});

const mount_button = (
	initial: { position?: Position; align?: Alignment; disabled?: boolean } = {}
) => {
	let popover!: Popover;
	const props = $state({
		position: initial.position,
		align: initial.align,
		disabled: initial.disabled,
		expose: (p: Popover) => {
			popover = p;
		}
	});
	mounted = mount_component(PopoverButtonHarness as any, props);
	flushSync();
	return { popover, props };
};

describe('PopoverButton', () => {
	test('its popover follows the props, which default when unset', () => {
		const { popover, props } = mount_button({ position: 'top' });
		assert.strictEqual(popover.position, 'top');
		assert.strictEqual(popover.align, 'center');
		assert.isFalse(popover.disabled);

		props.position = undefined;
		props.align = 'end';
		flushSync();
		assert.strictEqual(popover.position, 'bottom');
		assert.strictEqual(popover.align, 'end');
	});

	test('a change to one prop leaves what was set on the popover for another', () => {
		const { popover, props } = mount_button();
		popover.position = 'left';
		props.align = 'start';
		props.disabled = true;
		flushSync();
		assert.strictEqual(popover.position, 'left');
		assert.strictEqual(popover.align, 'start');
	});

	test('disabled closes the popover and keeps it closed', () => {
		const { popover, props } = mount_button();
		popover.show();
		assert.isTrue(popover.visible);
		props.disabled = true;
		flushSync();
		assert.isFalse(popover.visible);
		popover.show();
		assert.isFalse(popover.visible);
		props.disabled = false;
		flushSync();
		popover.show();
		assert.isTrue(popover.visible);
	});
});
