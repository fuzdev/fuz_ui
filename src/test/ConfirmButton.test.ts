/**
 * @vitest-environment jsdom
 */
import { describe, test, assert, vi, afterEach, beforeAll, afterAll } from 'vitest';
import { flushSync, createRawSnippet, type ComponentProps } from 'svelte';

import ConfirmButton from '#lib/ConfirmButton.svelte';
import ConfirmButtonHarness from './ConfirmButtonHarness.svelte';
import PopoverButtonHarness from './PopoverButtonHarness.svelte';
import { icon_checkmark } from '#lib/icons.ts';
import {
	mount_component,
	unmount_component,
	create_mouse_event,
	stub_animate
} from './test_helpers.ts';
import { stub_rect, stub_matches, next_frame } from './placement_test_helpers.ts';

/**
 * Gives a trigger a 40x20 box in the middle of the viewport. jsdom lays
 * nothing out, so the popover's content has no size: it sits at the point
 * its position and alignment name.
 */
const stub_trigger_rect = (trigger: HTMLElement): void =>
	stub_rect(trigger, { top: 300, left: 400, width: 40, height: 20 });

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

const mount_confirm = (
	props: Record<string, any> = {}
): { container: HTMLElement; trigger: HTMLButtonElement; onconfirm: ReturnType<typeof vi.fn> } => {
	const onconfirm = vi.fn();
	mounted = mount_component(ConfirmButton as any, {
		onconfirm,
		label: 'delete',
		title: 'delete item',
		...props
	});
	flushSync();
	const trigger = mounted.container.querySelector('button');
	assert(trigger instanceof HTMLButtonElement);
	stub_trigger_rect(trigger);
	return { container: mounted.container, trigger, onconfirm };
};

const click = (button: HTMLButtonElement): void => {
	button.dispatchEvent(create_mouse_event('click'));
	flushSync();
};

/** The popover's confirm button, found by the name its tooltip gives it. */
const find_confirm = (container: HTMLElement): HTMLButtonElement | null =>
	container.querySelector('button[aria-label="confirm delete item"]');

describe('ConfirmButton', () => {
	test('renders the label in the trigger, with the trigger props', () => {
		const { trigger } = mount_confirm();
		assert.equal(trigger.textContent.trim(), 'delete');
		// the label names it, so the title describes it, as a tooltip and not the browser's
		assert.equal(trigger.getAttribute('aria-description'), 'delete item');
		assert.isFalse(trigger.hasAttribute('aria-label'));
		assert.isFalse(trigger.hasAttribute('title'));
		assert.equal(trigger.getAttribute('aria-expanded'), 'false');
	});

	test('a click opens the popover, and confirming calls onconfirm and hides it', () => {
		const { container, trigger, onconfirm } = mount_confirm();
		click(trigger);
		assert.equal(trigger.getAttribute('aria-expanded'), 'true');
		const confirm = find_confirm(container);
		assert.ok(confirm, 'the confirm button names itself from the title');
		click(confirm);
		assert.equal(onconfirm.mock.calls.length, 1);
		assert.equal(trigger.getAttribute('aria-expanded'), 'false');
	});

	test('confirming returns the focus to the trigger before `onconfirm`, which can move it', () => {
		let focused_on_confirm: Element | null = null;
		const { container, trigger } = mount_confirm({
			onconfirm: () => {
				focused_on_confirm = document.activeElement;
			}
		});
		click(trigger);
		const confirm = find_confirm(container);
		assert.ok(confirm);
		confirm.focus();
		click(confirm);
		assert.strictEqual(focused_on_confirm, trigger);
		assert.strictEqual(document.activeElement, trigger);
	});

	test("the popover takes Popover's defaults, below and centered", () => {
		const { container, trigger } = mount_confirm();
		click(trigger);
		const content = container.querySelector('[role="dialog"]');
		assert(content instanceof HTMLElement);
		assert.equal(content.style.top, '320px');
		assert.equal(content.style.left, '420px');
	});

	test('position and align pass through to the popover', () => {
		const { container, trigger } = mount_confirm({ position: 'right', align: 'start' });
		click(trigger);
		const content = container.querySelector('[role="dialog"]');
		assert(content instanceof HTMLElement);
		assert.equal(content.style.left, '440px');
		assert.equal(content.style.top, '300px');
	});

	test('a position change repositions an open popover, and unset falls back to the default', async () => {
		let setters!: { set_position: (v: string | undefined) => void };
		mounted = mount_component(ConfirmButtonHarness as any, {
			onconfirm: () => {},
			hide_on_confirm: false,
			expose: (s: typeof setters) => (setters = s)
		});
		flushSync();
		setters.set_position('left');
		flushSync();
		const trigger = mounted.container.querySelector('button');
		assert(trigger instanceof HTMLButtonElement);
		stub_trigger_rect(trigger);
		click(trigger);
		const content = () => {
			const el = mounted!.container.querySelector('[role="dialog"]');
			assert(el instanceof HTMLElement);
			return el;
		};
		assert.equal(content().style.left, '400px');

		setters.set_position('right');
		flushSync();
		await next_frame();
		assert.equal(content().style.left, '440px');

		setters.set_position(undefined);
		flushSync();
		await next_frame();
		assert.equal(content().style.top, '320px', 'back to below');
	});

	test('a custom trigger attaching with no params still gets the position', () => {
		mounted = mount_component(PopoverButtonHarness as any, { position: 'right' });
		flushSync();
		const trigger = mounted.container.querySelector('button');
		assert(trigger instanceof HTMLButtonElement);
		stub_trigger_rect(trigger);
		click(trigger);
		const content = mounted.container.querySelector('[role="dialog"]');
		assert(content instanceof HTMLElement);
		assert.equal(content.style.left, '440px');
	});

	test('icon replaces the x mark on the icon-only trigger and the confirm button', () => {
		const { container, trigger } = mount_confirm({
			label: undefined,
			title: undefined,
			icon: icon_checkmark
		});
		assert.equal(trigger.querySelector('path')?.getAttribute('d'), icon_checkmark.paths[0]!.d);
		click(trigger);
		const confirm = container.querySelector('[role="dialog"] button[aria-label="confirm"]');
		assert.ok(confirm);
		assert.equal(confirm.querySelector('svg')?.getAttribute('aria-label'), icon_checkmark.label);
	});

	test('popover_button_attrs.class adds to the confirm button classes', () => {
		const { container, trigger } = mount_confirm({ popover_button_attrs: { class: 'extra' } });
		click(trigger);
		const confirm = find_confirm(container);
		assert.ok(confirm);
		assert.ok(confirm.classList.contains('extra'));
		assert.ok(confirm.classList.contains('intent_negative'));
		assert.ok(confirm.classList.contains('icon_button'));
	});

	test('popover_attrs go to the popover, whose classes a class adds to', () => {
		const { container, trigger } = mount_confirm({
			popover_attrs: { id: 'confirm_popover', class: 'extra' }
		});
		click(trigger);
		const content = container.querySelector('[role="dialog"]');
		assert.ok(content);
		assert.equal(content.id, 'confirm_popover');
		assert.ok(content.classList.contains('extra'));
		assert.ok(content.classList.contains('popover-content'));
	});

	test('popover_button_attrs takes no onclick', () => {
		type Attrs = NonNullable<ComponentProps<typeof ConfirmButton>['popover_button_attrs']>;
		const attrs: Attrs = { class: 'extra' };
		// @ts-expect-error
		attrs.onclick = () => {};
	});

	test('hide_on_confirm={false} keeps the popover open', () => {
		const { container, trigger, onconfirm } = mount_confirm({ hide_on_confirm: false });
		click(trigger);
		const confirm = find_confirm(container);
		assert.ok(confirm);
		click(confirm);
		assert.equal(onconfirm.mock.calls.length, 1);
		assert.equal(trigger.getAttribute('aria-expanded'), 'true');
	});

	test('with neither a title nor a label the confirm button is named confirm', () => {
		const { container, trigger } = mount_confirm({ title: undefined, label: undefined });
		click(trigger);
		assert.ok(container.querySelector('[role="dialog"] button[aria-label="confirm"]'));
	});

	test('pending, the trigger is aria-disabled, enabled, and does not open', () => {
		const { container, trigger } = mount_confirm({ pending: true });
		assert.equal(trigger.getAttribute('aria-disabled'), 'true');
		assert.notOk(trigger.disabled);
		click(trigger);
		assert.equal(trigger.getAttribute('aria-expanded'), 'false');
		assert.equal(find_confirm(container), null);
	});

	test('pending, the trigger keeps its label as its name', () => {
		const { trigger } = mount_confirm({ pending: true });
		const id = trigger.getAttribute('aria-labelledby');
		assert(id);
		assert.equal(document.getElementById(id)?.textContent.trim(), 'delete');
	});

	test("a class merges with the trigger's own", () => {
		const { trigger } = mount_confirm({ class: 'plain' });
		assert.ok(trigger.classList.contains('plain'));
		assert.ok(trigger.classList.contains('pending-button'));
	});

	test('pending turning true closes an open popover, so its confirm cannot run again', () => {
		const onconfirm = vi.fn();
		let setters!: { set_pending: (v: boolean) => void; set_disabled: (v: boolean) => void };
		mounted = mount_component(ConfirmButtonHarness as any, {
			onconfirm,
			hide_on_confirm: false,
			expose: (s: typeof setters) => (setters = s)
		});
		flushSync();
		const trigger = mounted.container.querySelector('button');
		assert(trigger instanceof HTMLButtonElement);
		click(trigger);
		const confirm = find_confirm(mounted.container);
		assert.ok(confirm);
		click(confirm);
		assert.equal(onconfirm.mock.calls.length, 1);
		assert.equal(
			trigger.getAttribute('aria-expanded'),
			'true',
			'hide_on_confirm={false} keeps it open'
		);

		setters.set_pending(true);
		flushSync();
		assert.equal(trigger.getAttribute('aria-expanded'), 'false');
	});

	test('disabled turning true closes an open popover', () => {
		let setters!: { set_pending: (v: boolean) => void; set_disabled: (v: boolean) => void };
		mounted = mount_component(ConfirmButtonHarness as any, {
			onconfirm: () => {},
			expose: (s: typeof setters) => (setters = s)
		});
		flushSync();
		const trigger = mounted.container.querySelector('button');
		assert(trigger instanceof HTMLButtonElement);
		click(trigger);
		assert.equal(trigger.getAttribute('aria-expanded'), 'true');
		setters.set_disabled(true);
		flushSync();
		assert.equal(trigger.getAttribute('aria-expanded'), 'false');
		assert.ok(trigger.disabled);
	});

	test('with no label but a title, the title names the trigger and the icon is decorative', () => {
		const { trigger } = mount_confirm({ label: undefined });
		const svg = trigger.querySelector('svg');
		assert.ok(svg);
		assert.equal(svg.getAttribute('aria-hidden'), 'true');
		assert.equal(trigger.getAttribute('aria-label'), 'delete item');
		assert.isFalse(trigger.hasAttribute('aria-description'));
		assert.isFalse(trigger.hasAttribute('title'));
	});

	test('with children and a title, the content names the trigger and the title describes it', () => {
		const { trigger } = mount_confirm({
			label: undefined,
			children: createRawSnippet(() => ({ render: () => '<span>remove all</span>' }))
		});
		assert.equal(trigger.getAttribute('aria-description'), 'delete item');
		assert.isFalse(trigger.hasAttribute('aria-label'));
	});

	test("an aria-label of the trigger's own wins over the title", () => {
		const { trigger } = mount_confirm({ label: undefined, 'aria-label': 'mine' });
		assert.equal(trigger.getAttribute('aria-label'), 'mine');
	});

	test('an aria-label passed as undefined leaves the title as the name', () => {
		const { trigger } = mount_confirm({ label: undefined, 'aria-label': undefined });
		assert.equal(trigger.getAttribute('aria-label'), 'delete item');
	});

	test('the title shows as a tooltip on the trigger, out of the way while the popover is open', () => {
		const { trigger } = mount_confirm();
		const shown = (): Array<string | null> =>
			[...document.querySelectorAll<HTMLElement>('[role="tooltip"]')]
				.filter((surface) => !surface.hidden)
				.map((surface) => surface.textContent);
		const focus_by_keyboard = (): void => {
			trigger.blur();
			stub_matches(trigger, ':focus-visible', () => true);
			trigger.focus();
			flushSync();
		};
		focus_by_keyboard();
		assert.deepStrictEqual(shown(), ['delete item']);

		click(trigger);
		assert.deepStrictEqual(shown(), [], 'hidden when the popover opens');
		focus_by_keyboard();
		assert.deepStrictEqual(shown(), [], 'and kept away while it is open');

		click(trigger);
		focus_by_keyboard();
		assert.deepStrictEqual(shown(), ['delete item'], 'back once it closes');
	});

	test('without a title, the label names the confirm button and the trigger has no tooltip', () => {
		const { container, trigger } = mount_confirm({ title: undefined, label: 'delete item' });
		assert.isFalse(trigger.hasAttribute('aria-description'));
		assert.isFalse(trigger.hasAttribute('aria-label'));
		stub_matches(trigger, ':focus-visible', () => true);
		trigger.focus();
		flushSync();
		assert.isNull(document.querySelector('[role="tooltip"]'));

		click(trigger);
		assert.ok(find_confirm(container));
	});

	test('the tooltips follow a change of the title', () => {
		let setters!: { set_title: (v: string) => void };
		mounted = mount_component(ConfirmButtonHarness as any, {
			onconfirm: () => {},
			expose: (s: typeof setters) => (setters = s)
		});
		flushSync();
		const trigger = mounted.container.querySelector('button')!;
		stub_trigger_rect(trigger);
		click(trigger);
		assert.ok(find_confirm(mounted.container));
		setters.set_title('remove item');
		flushSync();
		assert.equal(trigger.getAttribute('aria-description'), 'remove item');
		assert.ok(mounted.container.querySelector('button[aria-label="confirm remove item"]'));
	});

	test('with popover_button_content, that names the confirm button and the title describes it', () => {
		const { container, trigger } = mount_confirm({
			popover_button_content: createRawSnippet(() => ({ render: () => '<span>yes, delete</span>' }))
		});
		click(trigger);
		const confirm = container.querySelector('button[aria-description="confirm delete item"]');
		assert.ok(confirm);
		assert.isFalse(confirm.hasAttribute('aria-label'));
	});

	test('the confirm button is named by its tooltip, its icon decorative', () => {
		const { container, trigger } = mount_confirm();
		click(trigger);
		const confirm = find_confirm(container);
		assert.ok(confirm);
		const svg = confirm.querySelector('svg');
		assert.ok(svg);
		assert.equal(svg.getAttribute('aria-hidden'), 'true');
	});

	test('with neither label nor title, the icon-only trigger is named confirm, not by its icon', () => {
		const { trigger } = mount_confirm({ label: undefined, title: undefined });
		assert.equal(trigger.getAttribute('aria-label'), 'confirm');
		assert.equal(trigger.querySelector('svg')?.getAttribute('aria-hidden'), 'true');
	});

	test('with children and no title, the content names the trigger', () => {
		const { trigger } = mount_confirm({
			label: undefined,
			title: undefined,
			children: createRawSnippet(() => ({ render: () => '<span>remove all</span>' }))
		});
		assert.isFalse(trigger.hasAttribute('aria-label'));
	});

	test('disabled passes through to the trigger', () => {
		const { trigger } = mount_confirm({ disabled: true });
		assert.ok(trigger.disabled);
	});
});
