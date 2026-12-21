/**
 * Popover state class with trigger and content attachments.
 *
 * `Popover` manages visibility, placement, outside-click and Escape
 * dismissal, and ARIA attributes. Its `trigger` and `content` attachments
 * wire up the two elements via Svelte's `{@attach}` directive.
 *
 * While visible, the trigger carries `aria-expanded="true"` and
 * `aria-controls` naming the content (cleared on hide, when the content
 * element typically leaves the DOM). The content gets `role="dialog"` unless
 * it already has a role, and is named by the trigger (`aria-labelledby`)
 * unless it already has a name.
 *
 * Escape closes a visible popover and, when focus was inside the content,
 * returns it to the trigger. Each visible popover listens on `document` in
 * the bubble phase and only the newest handles the key, so one Escape closes
 * one layer. One that's out of view with its trigger is passed over. It
 * prevents the default so an enclosing layer (an `AppShell` overlay) stays
 * open; an already-prevented Escape is left alone. A tooltip showing inside
 * the content hides on the same Escape, and a contextmenu open over it takes
 * the key first, so the popover closes on the next. While a modal (`:modal`) is open, a
 * popover outside it leaves Escape to the modal; a popover inside the modal
 * still closes first.
 *
 * A click outside the trigger and the content closes it, once the click has
 * run its course, so another element's `onclick` can `show`, `hide`, or
 * `toggle` it. It's judged as it starts, so a click counts even where a
 * listener swallows it, and one on content that it removes is still inside. A
 * press that starts inside and ends outside, like a drag that selects text,
 * leaves it open.
 *
 * The content is held against the trigger by `place_at_anchor`: in the top
 * layer, as a `popover="manual"`, so it paints over everything else and no
 * ancestor's `overflow` clips it, and following the trigger while open. It
 * sits at `position`, unless that side has no room and the opposite side
 * does: then it sits there. It lines up at `align`, and slides along its
 * side as far as it takes to stay in the viewport.
 *
 * The content element's own CSS does the rest, as `anchor_placement.ts`
 * describes: its `margin` is the gap from the trigger and from the
 * viewport's edges, the browser's `[popover]` style applies to it unless
 * reset, and content that can outgrow the viewport takes a `max-height` of
 * `var(--anchor_available_height)` with an `overflow`. Render it beside the
 * trigger, so it's inside whatever modal `<dialog>` the trigger is in.
 *
 * For the common button + popover pattern, see `PopoverButton`.
 *
 * @example
 * ```svelte
 * <script lang="ts">
 * 	import {Popover} from '@fuzdev/fuz_ui/popover.svelte.ts';
 *
 * 	const popover = new Popover({position: 'right', align: 'start'});
 * </script>
 *
 * <button type="button" {@attach popover.trigger}>toggle</button>
 * {#if popover.visible}
 * 	<div class="popover" {@attach popover.content}>
 * 		<button type="button" onclick={() => popover.hide()}>close</button>
 * 	</div>
 * {/if}
 *
 * <style>
 * 	.popover {
 * 		margin: var(--space_xs);
 * 		border: none;
 * 		padding: var(--space_md);
 * 		overflow: visible;
 * 		color: inherit;
 * 		background-color: var(--shade_00);
 * 	}
 * </style>
 * ```
 *
 * @module
 */

import { untrack } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import { on } from 'svelte/events';
import { swallow } from '@fuzdev/fuz_util/dom.ts';

import type { Position, Alignment } from './position_helpers.ts';
import { anchored_is_out_of_view, place_at_anchor } from './anchor_placement.ts';
import { create_client_id } from './helpers.ts';
import { modal_excludes } from './top_layer.ts';

/**
 * The popovers listening for Escape, oldest first — only the last one that
 * can take it handles it. Each enters on show (or on content attach while visible) and leaves on
 * hide or content teardown.
 */
const escape_stack: Array<Popover> = [];

/**
 * Options for a `Popover`.
 */
export interface PopoverOptions {
	/**
	 * The side of the trigger the content sits on; it takes the opposite side
	 * when this one has no room.
	 * @default 'bottom'
	 */
	position?: Position | undefined;
	/**
	 * How the content lines up along that side.
	 * @default 'center'
	 */
	align?: Alignment | undefined;
	/**
	 * Whether the popover can't open.
	 * @default false
	 */
	disabled?: boolean | undefined;
}

/**
 * Class that manages a popover's state: whether it's visible and where it
 * sits, with the `trigger` and `content` attachments that wire the two
 * elements. The module comment describes the behavior.
 *
 * `visible` and the settings are reactive, so markup can read and bind them.
 * `visible` is only read: `show`, `hide`, and `toggle` change it, since
 * the listeners and the ARIA move with it.
 */
export class Popover {
	#visible = $state.raw(false);
	/** Whether the popover is showing. */
	get visible(): boolean {
		return this.#visible;
	}

	/**
	 * `visible` for the logic here, which doesn't read the state: an effect that
	 * calls `show` or `hide` would rerun on the change, and a teardown gets the
	 * state's old value.
	 */
	#shown = false;

	/**
	 * The side of the trigger the content sits on; it takes the opposite side
	 * when this one has no room. Like `align`, setting it moves visible
	 * content on the next frame.
	 */
	position: Position = $state.raw()!;

	/** How the content lines up along that side. */
	align: Alignment = $state.raw()!;

	#disabled: boolean = $state.raw()!;
	/** Whether the popover can't open; setting it hides an open one. */
	get disabled(): boolean {
		return this.#disabled;
	}
	set disabled(value: boolean) {
		this.#disabled = value;
		if (value) this.hide();
	}

	#trigger_element: HTMLElement | null = null;
	#content_element: HTMLElement | null = null;

	/** The id of the trigger that `#label_content` named the content by. */
	#label_id: string | null = null;

	#outside_click_cleanup: (() => void) | undefined;
	/** Hides the popover after a click outside. */
	#outside_click_timer: ReturnType<typeof setTimeout> | undefined;
	#escape_cleanup: (() => void) | undefined;

	constructor(options?: PopoverOptions) {
		this.position = options?.position ?? 'bottom';
		this.align = options?.align ?? 'center';
		this.#disabled = options?.disabled ?? false;
	}

	/**
	 * Shows the popover, or keeps it open in the `onclick` of an element outside
	 * it, whose click would close it. No-ops otherwise when already visible, and
	 * when `disabled`.
	 *
	 * @mutates `this`
	 */
	show(): void {
		this.#cancel_outside_click();
		if (this.#shown || untrack(() => this.#disabled)) return;
		this.#shown = true;
		this.#visible = true;
		this.#listen();
		this.#update_trigger_aria();
	}

	/**
	 * Hides the popover. No-ops when already hidden.
	 *
	 * @mutates `this`
	 */
	hide(): void {
		if (!this.#shown) return;
		this.#shown = false;
		this.#visible = false;
		this.#unlisten();
		this.#update_trigger_aria();
	}

	/**
	 * Toggles the popover, or sets it to the given value.
	 *
	 * @param visible - desired visibility (defaults to the inverse of current)
	 * @mutates `this`
	 */
	toggle(visible = !this.#shown): void {
		if (visible) {
			this.show();
		} else {
			this.hide();
		}
	}

	/**
	 * Attachment for the element that opens and closes the popover on click,
	 * and carries `aria-expanded` and `aria-controls`. Its listener swallows
	 * the click, so the element's own `onclick` never runs. Detaching it hides
	 * the popover, unless another takes its place at once.
	 */
	trigger: Attachment<HTMLElement> = (node) => {
		this.#trigger_element = node;
		this.#update_trigger_aria();
		this.#label_content();
		const click_cleanup = on(node, 'click', (event) => {
			swallow(event);
			this.toggle();
		});
		return () => {
			click_cleanup();
			// a newer trigger owns the state now
			if (this.#trigger_element !== node) return;
			this.#trigger_element = null;
			// with nothing left to sit against, unless this was a swap or a rerun,
			// whose next trigger attaches in the same flush
			queueMicrotask(() => {
				if (!this.#trigger_element) this.hide();
			});
		};
	};

	/**
	 * Attachment for the popover's content element, which it shows in the top
	 * layer and holds against the trigger. The element gets `role="dialog"`
	 * unless it has a role, and the trigger as its name unless it has one.
	 * Render it only while `visible`; detaching it hides the popover.
	 */
	content: Attachment<HTMLElement> = (node) => {
		this.#content_element = node;
		// the trigger is read on every frame, so one that attaches later is picked up
		const stop_placing = place_at_anchor(() => ({
			anchor: this.#trigger_element,
			position: this.position,
			align: this.align
		}))(node);
		if (!node.hasAttribute('role')) node.setAttribute('role', 'dialog');
		if (this.#shown) this.#listen();
		this.#label_content();
		this.#update_trigger_aria();
		return () => {
			stop_placing?.();
			// a newer content node owns the state now
			if (this.#content_element !== node) return;
			// with nothing left to show
			this.hide();
			this.#content_element = null;
		};
	};

	/** Starts listening for an outside click and for Escape, once. */
	#listen(): void {
		this.#outside_click_cleanup ??= this.#listen_outside_click();
		if (this.#escape_cleanup) return;
		const off = on(document, 'keydown', (event) => {
			if (event.key !== 'Escape' || event.defaultPrevented) return;
			if (!this.#takes_escape()) return;
			// a newer one handles it
			const newer = escape_stack.slice(escape_stack.indexOf(this) + 1);
			if (newer.some((popover) => popover.#takes_escape())) return;
			event.preventDefault();
			const active = document.activeElement;
			const return_focus = !!active && !!this.#content_element?.contains(active);
			this.hide();
			if (return_focus) this.#trigger_element?.focus();
		});
		escape_stack.push(this);
		this.#escape_cleanup = () => {
			off();
			const index = escape_stack.indexOf(this);
			if (index !== -1) escape_stack.splice(index, 1);
		};
	}

	/** Whether Escape can close this one: it's in view, and no modal has the key. */
	#takes_escape(): boolean {
		return (
			!anchored_is_out_of_view(this.#content_element) && !modal_excludes(this.#content_element)
		);
	}

	/**
	 * Listens for a click outside in the capture phase, before any listener
	 * can swallow it or remove its target, and hides once it's been dispatched,
	 * so an `onclick` that toggles the popover sees it as it was.
	 */
	#listen_outside_click(): () => void {
		let pressed_inside = false;
		const is_inside = (event: Event): boolean => {
			const target = event.target as Node;
			return !!(this.#content_element?.contains(target) || this.#trigger_element?.contains(target));
		};
		const cleanups = [
			on(document, 'pointerdown', (event) => (pressed_inside = is_inside(event)), {
				capture: true
			}),
			on(
				document,
				'click',
				(event) => {
					// a click from the keyboard has no press, and the last one may have
					// come to no click, like a right-click's
					if ((event.detail !== 0 && pressed_inside) || is_inside(event)) return;
					if (!this.#content_element || !this.#trigger_element) return;
					this.#outside_click_timer ??= setTimeout(() => this.hide());
				},
				{ capture: true }
			)
		];
		return () => {
			this.#cancel_outside_click();
			for (const cleanup of cleanups) cleanup();
		};
	}

	#cancel_outside_click(): void {
		clearTimeout(this.#outside_click_timer);
		this.#outside_click_timer = undefined;
	}

	#unlisten(): void {
		this.#outside_click_cleanup?.();
		this.#outside_click_cleanup = undefined;
		this.#escape_cleanup?.();
		this.#escape_cleanup = undefined;
	}

	/**
	 * Updates the trigger's ARIA: `aria-expanded` always, and `aria-controls`
	 * only while visible with content attached.
	 */
	#update_trigger_aria(): void {
		const trigger = this.#trigger_element;
		if (!trigger) return;
		trigger.setAttribute('aria-expanded', this.#shown ? 'true' : 'false');
		if (this.#shown && this.#content_element) {
			const content_id = this.#content_element.id || create_client_id('popover-content');
			this.#content_element.id = content_id;
			trigger.setAttribute('aria-controls', content_id);
		} else {
			trigger.removeAttribute('aria-controls');
		}
	}

	/**
	 * Names the content by the trigger (`aria-labelledby`) unless the content
	 * already carries a name of its own. A new trigger takes over from an old
	 * one it was named by.
	 */
	#label_content(): void {
		const content = this.#content_element;
		const trigger = this.#trigger_element;
		if (!content || !trigger) return;
		if (content.hasAttribute('aria-label')) return;
		const labelledby = content.getAttribute('aria-labelledby');
		if (labelledby !== null && labelledby !== this.#label_id) return;
		const trigger_id = trigger.id || create_client_id('popover-trigger');
		trigger.id = trigger_id;
		this.#label_id = trigger_id;
		content.setAttribute('aria-labelledby', trigger_id);
	}
}
