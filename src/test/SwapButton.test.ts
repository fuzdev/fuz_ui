/**
 * @vitest-environment jsdom
 */
import { describe, test, assert, vi, afterEach } from 'vitest';
import { createRawSnippet, flushSync } from 'svelte';

import { tooltip, type TooltipProps } from '#lib/tooltip_state.svelte.ts';
import SwapButtonHarness from './SwapButtonHarness.svelte';
import { mount_component, unmount_component, create_mouse_event } from './test_helpers.ts';

let mounted: { instance: any; container: HTMLElement } | null = null;

afterEach(async () => {
	if (mounted) {
		await unmount_component(mounted.instance, mounted.container);
		mounted = null;
	}
});

const mount_harness = (
	button_props: Record<string, any>,
	get_attrs?: (swapped: boolean) => TooltipProps
): { button: HTMLButtonElement; set_swapped: (value: boolean) => void } => {
	mounted = mount_component(SwapButtonHarness as any, {
		button_props: { children: 'reset', swapped_children: 'restore', ...button_props },
		get_attrs
	});
	flushSync();
	const button = mounted.container.querySelector('button');
	assert(button instanceof HTMLButtonElement);
	const { instance } = mounted;
	return {
		button,
		set_swapped: (value) => {
			instance.set_swapped(value);
			flushSync();
		}
	};
};

const click = (button: HTMLButtonElement): void => {
	button.dispatchEvent(create_mouse_event('click'));
	flushSync();
};

const shown_text = (button: HTMLButtonElement): string | undefined =>
	button.querySelector('.form.shown')?.textContent ?? undefined;

const hidden_text = (button: HTMLButtonElement): string | undefined =>
	button.querySelector('.form:not(.shown)')?.textContent ?? undefined;

describe('SwapButton', () => {
	test('renders both forms, showing children unless swapped', () => {
		const { button, set_swapped } = mount_harness({});
		assert.equal(button.type, 'button');
		assert.equal(shown_text(button), 'reset');
		assert.equal(hidden_text(button), 'restore');
		set_swapped(true);
		assert.equal(shown_text(button), 'restore');
		assert.equal(hidden_text(button), 'reset');
	});

	test('type defaults to button and can be overridden, also while swapped', () => {
		const { button, set_swapped } = mount_harness({
			type: 'submit',
			swapped_attrs: { type: 'reset' }
		});
		assert.equal(button.type, 'submit');
		set_swapped(true);
		assert.equal(button.type, 'reset');
	});

	test('swapped_attrs can disable the swapped form', () => {
		const { button, set_swapped } = mount_harness({ swapped_attrs: { disabled: true } });
		assert.notOk(button.disabled);
		set_swapped(true);
		assert.ok(button.disabled);
	});

	test('the form not shown is aria-hidden', () => {
		const { button, set_swapped } = mount_harness({});
		const [form_1, form_2] = button.querySelectorAll('.form');
		assert.notOk(form_1!.hasAttribute('aria-hidden'));
		assert.equal(form_2!.getAttribute('aria-hidden'), 'true');
		set_swapped(true);
		assert.equal(form_1!.getAttribute('aria-hidden'), 'true');
		assert.notOk(form_2!.hasAttribute('aria-hidden'));
	});

	test('renders snippet content', () => {
		const { button } = mount_harness({
			children: createRawSnippet(() => ({ render: () => '<b>reset</b>' })),
			swapped_children: createRawSnippet(() => ({ render: () => '<i>restore</i>' }))
		});
		assert.ok(button.querySelector('.form.shown b'));
		assert.ok(button.querySelector('.form:not(.shown) i'));
	});

	test('a click changes nothing itself', () => {
		const { button } = mount_harness({});
		click(button);
		assert.equal(shown_text(button), 'reset');
	});

	test('swapped_attrs replaces onclick and title while swapped', () => {
		const onclick = vi.fn();
		const onclick_swapped = vi.fn();
		const { button, set_swapped } = mount_harness({
			onclick,
			title: 'reset to the defaults',
			swapped_attrs: { onclick: onclick_swapped, title: 'restore the settings' }
		});
		assert.equal(button.title, 'reset to the defaults');
		click(button);
		assert.equal(onclick.mock.calls.length, 1);
		assert.equal(onclick_swapped.mock.calls.length, 0);

		set_swapped(true);
		assert.equal(button.title, 'restore the settings');
		click(button);
		assert.equal(onclick.mock.calls.length, 1);
		assert.equal(onclick_swapped.mock.calls.length, 1);
	});

	test('one onclick serves both forms when swapped_attrs has none', () => {
		const onclick = vi.fn();
		const { button, set_swapped } = mount_harness({
			onclick,
			swapped_attrs: { title: 'restore' }
		});
		click(button);
		set_swapped(true);
		click(button);
		assert.equal(onclick.mock.calls.length, 2);
	});

	test('swapped_attrs adds to class rather than replacing it', () => {
		const { button, set_swapped } = mount_harness({
			class: 'plain',
			swapped_attrs: { class: 'selected' }
		});
		assert.ok(button.classList.contains('swap-button'));
		assert.ok(button.classList.contains('plain'));
		assert.notOk(button.classList.contains('selected'));
		set_swapped(true);
		assert.ok(button.classList.contains('plain'));
		assert.ok(button.classList.contains('selected'));
	});

	test('stays the same element across a swap, keeping focus', () => {
		const { button, set_swapped } = mount_harness({});
		button.focus();
		assert.equal(document.activeElement, button);
		set_swapped(true);
		assert.equal(mounted!.container.querySelector('button'), button);
		assert.equal(document.activeElement, button);
	});

	test('a tooltip names the form that shows, and the one before it closes', () => {
		const { button, set_swapped } = mount_harness({}, (swapped) =>
			tooltip(swapped ? 'restore' : 'clear', { label: true })
		);
		const get_open = (): Array<string> =>
			Array.from(document.querySelectorAll('[role="tooltip"]'), (t) => t.textContent.trim());
		assert.equal(button.ariaLabel, 'clear');
		button.focus();
		flushSync();
		assert.deepEqual(get_open(), ['clear']);
		set_swapped(true);
		assert.equal(button.ariaLabel, 'restore');
		assert.equal(document.activeElement, button);
		assert.notInclude(get_open(), 'clear');
	});
});
