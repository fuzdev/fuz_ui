/**
 * @vitest-environment jsdom
 */
import { describe, test, assert, afterEach } from 'vitest';
import { flushSync } from 'svelte';

import { Popover } from '#lib/popover.svelte.ts';
import type { Alignment, Position } from '#lib/position_helpers.ts';
import PopoverButtonHarness from './PopoverButtonHarness.svelte';
import { mount_component, unmount_component } from './test_helpers.ts';

let mounted: { instance: any; container: HTMLElement } | null = null;

afterEach(async () => {
	if (mounted) {
		await unmount_component(mounted.instance, mounted.container);
		mounted = null;
	}
});

const mount_button = (
	popover: Popover,
	initial: { position?: Position; align?: Alignment; disabled?: boolean } = {}
) => {
	const props = $state({
		popover,
		position: initial.position,
		align: initial.align,
		disabled: initial.disabled
	});
	mounted = mount_component(PopoverButtonHarness as any, props);
	flushSync();
	return props;
};

describe('PopoverButton with a `popover` of the owner’s', () => {
	test('what the owner sets later survives a change to another prop', () => {
		const popover = new Popover();
		const props = mount_button(popover);
		popover.position = 'left';
		popover.disabled = true;

		props.align = 'start';
		flushSync();
		assert.strictEqual(popover.align, 'start');
		assert.strictEqual(popover.position, 'left');
		assert.isTrue(popover.disabled);

		popover.align = 'end';
		props.position = 'top';
		flushSync();
		assert.strictEqual(popover.position, 'top');
		assert.strictEqual(popover.align, 'start', 'the prop wins while it is set');

		props.align = undefined;
		flushSync();
		assert.strictEqual(popover.align, 'end');
	});

	test('the owner cannot enable the popover of a disabled button', () => {
		const popover = new Popover();
		mount_button(popover, { disabled: true });
		popover.disabled = false;
		flushSync();
		assert.isTrue(popover.disabled);
		popover.show();
		assert.isFalse(popover.visible);
	});

	test('a prop overrides the popover’s own setting while it is set', () => {
		const popover = new Popover({ position: 'right' });
		const props = mount_button(popover, { position: 'top', disabled: true });
		assert.strictEqual(popover.position, 'top');
		assert.isTrue(popover.disabled);

		props.position = undefined;
		props.disabled = false;
		flushSync();
		assert.strictEqual(popover.position, 'right');
		assert.isFalse(popover.disabled);
	});

	test('a setting the owner changes while the prop is set stands once it is unset', () => {
		const popover = new Popover({ position: 'right' });
		const props = mount_button(popover, { position: 'top' });
		popover.position = 'left';
		props.position = undefined;
		flushSync();
		assert.strictEqual(popover.position, 'left');
	});

	test('a popover disabled by its owner stays disabled with `disabled={false}`', () => {
		const popover = new Popover({ disabled: true });
		const props = mount_button(popover, { disabled: false });
		assert.isTrue(popover.disabled);
		props.disabled = true;
		flushSync();
		props.disabled = false;
		flushSync();
		assert.isTrue(popover.disabled);
	});
});
