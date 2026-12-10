/**
 * @vitest-environment jsdom
 */
import { describe, test, assert, vi, afterEach } from 'vitest';
import { flushSync } from 'svelte';
import { createAttachmentKey } from 'svelte/attachments';
import { on } from 'svelte/events';

import PendingButtonHarness from './PendingButtonHarness.svelte';
import { mount_component, unmount_component, create_mouse_event } from './test_helpers.ts';

let mounted: { instance: any; container: HTMLElement } | null = null;

afterEach(async () => {
	if (mounted) {
		await unmount_component(mounted.instance, mounted.container);
		mounted = null;
	}
});

const mount_harness = (
	button_props: Record<string, any>
): {
	button: HTMLButtonElement;
	onclick: ReturnType<typeof vi.fn>;
	onsubmit: ReturnType<typeof vi.fn>;
} => {
	const onclick = vi.fn();
	const onsubmit = vi.fn();
	mounted = mount_component(PendingButtonHarness as any, {
		button_props: { onclick, ...button_props },
		onsubmit
	});
	flushSync();
	const button = mounted.container.querySelector('button');
	assert(button instanceof HTMLButtonElement);
	return { button, onclick, onsubmit };
};

const click = (button: HTMLButtonElement): void => {
	button.dispatchEvent(create_mouse_event('click'));
	flushSync();
};

describe('PendingButton', () => {
	test('not pending, a click calls onclick and submits', () => {
		const { button, onclick, onsubmit } = mount_harness({ pending: false });
		assert.notOk(button.hasAttribute('aria-disabled'));
		click(button);
		assert.equal(onclick.mock.calls.length, 1);
		assert.equal(onsubmit.mock.calls.length, 1);
	});

	test('pending, the button is aria-disabled and stays natively enabled', () => {
		const { button } = mount_harness({ pending: true });
		assert.equal(button.getAttribute('aria-disabled'), 'true');
		assert.notOk(button.disabled);
	});

	test('pending, a click neither calls onclick nor submits', () => {
		const { button, onclick, onsubmit } = mount_harness({ pending: true });
		click(button);
		assert.equal(onclick.mock.calls.length, 0);
		assert.equal(onsubmit.mock.calls.length, 0);
	});

	test('pending, a click does not reach an ancestor listener', () => {
		const { button } = mount_harness({ pending: true });
		const ancestor_onclick = vi.fn();
		document.body.addEventListener('click', ancestor_onclick);
		click(button);
		document.body.removeEventListener('click', ancestor_onclick);
		assert.equal(ancestor_onclick.mock.calls.length, 0);
	});

	test('pending, a click does not reach a native listener inside the mount root', () => {
		const { button } = mount_harness({ pending: true });
		const form = button.closest('form');
		assert(form);
		const form_onclick = vi.fn();
		form.addEventListener('click', form_onclick);
		click(button);
		form.removeEventListener('click', form_onclick);
		assert.equal(form_onclick.mock.calls.length, 0);
	});

	test('pending, a click does not reach a listener attached to the button before its own', () => {
		// an attachment passed through `rest`, like `Popover.trigger`, which
		// attaches before the button's own
		const earlier = vi.fn();
		const { button } = mount_harness({
			pending: true,
			[createAttachmentKey()]: (node: HTMLElement) => on(node, 'click', earlier)
		});
		click(button);
		assert.equal(earlier.mock.calls.length, 0);
	});

	test('pending, a focused button keeps focus', () => {
		const { button } = mount_harness({ pending: true });
		button.focus();
		assert.equal(document.activeElement, button);
	});

	test('pending, the button is labelled by its hidden content', () => {
		const { button } = mount_harness({ pending: true });
		const id = button.getAttribute('aria-labelledby');
		assert(id);
		assert.equal(document.getElementById(id)?.textContent.trim(), 'save');
		assert.equal(button.querySelector('.animation')?.getAttribute('aria-hidden'), 'true');
	});

	test('pending, a consumer aria-label stays the name', () => {
		const { button } = mount_harness({ pending: true, 'aria-label': 'save the draft' });
		assert.notOk(button.hasAttribute('aria-labelledby'));
		assert.equal(button.getAttribute('aria-label'), 'save the draft');
	});

	test('not pending, there is no aria-labelledby', () => {
		const { button } = mount_harness({ pending: false });
		assert.notOk(button.hasAttribute('aria-labelledby'));
	});

	test('disabled passes through independent of pending', () => {
		const { button } = mount_harness({ pending: false, disabled: true });
		assert.ok(button.disabled);
	});

	test('a consumer aria-disabled applies when not pending', () => {
		const { button } = mount_harness({ pending: false, 'aria-disabled': true });
		assert.equal(button.getAttribute('aria-disabled'), 'true');
	});
});
