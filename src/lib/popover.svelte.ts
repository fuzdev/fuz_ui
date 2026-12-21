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
 * one layer. It prevents the default so enclosing layers (an `AppShell` overlay,
 * a contextmenu) stay open; an already-prevented Escape is left alone. While
 * a modal (`:modal`) is open, a popover outside it leaves Escape to the modal;
 * a popover inside the modal still closes first.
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
import { place_at_anchor } from './anchor_placement.ts';

const create_client_id = (): string => Math.random().toString(36).substring(2);

/**
 * The popovers listening for Escape, oldest first — only the last one handles
 * it. Each enters on show (or on content attach while visible) and leaves on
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

	#outside_click_cleanup: (() => void) | undefined;
	#escape_cleanup: (() => void) | undefined;

	constructor(options?: PopoverOptions) {
		this.position = options?.position ?? 'bottom';
		this.align = options?.align ?? 'center';
		this.#disabled = options?.disabled ?? false;
	}

	/**
	 * Shows the popover. No-ops when already visible or `disabled`.
	 *
	 * @mutates `this`
	 */
	show(): void {
		if (this.#visible || this.#disabled) return;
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
		if (!this.#visible) return;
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
	toggle(visible = !this.#visible): void {
		if (visible) {
			this.show();
		} else {
			this.hide();
		}
	}

	/**
	 * Attachment for the element that opens and closes the popover on click,
	 * and carries `aria-expanded` and `aria-controls`. Its listener swallows
	 * the click, so the element's own `onclick` never runs.
	 */
	trigger: Attachment<HTMLElement> = (node) => {
		this.#trigger_element = node;
		// untracked, so showing and hiding don't rerun the attachment
		untrack(() => {
			this.#update_trigger_aria();
			this.#label_content();
		});
		const click_cleanup = on(node, 'click', (event) => {
			swallow(event);
			this.toggle();
		});
		return () => {
			click_cleanup();
			if (this.#trigger_element === node) this.#trigger_element = null;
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
		// untracked, so showing and hiding don't rerun the attachment
		untrack(() => {
			if (this.#visible) this.#listen();
			this.#label_content();
			this.#update_trigger_aria();
		});
		return () => {
			stop_placing?.();
			// a newer content node owns the state now
			if (this.#content_element !== node) return;
			// with nothing left to show
			this.hide();
			this.#content_element = null;
			this.#update_trigger_aria();
		};
	};

	/** Starts listening for an outside click and for Escape, once. */
	#listen(): void {
		this.#outside_click_cleanup ??= on(document, 'click', (event) => {
			const target = event.target as Node;
			if (
				this.#content_element &&
				this.#trigger_element &&
				!this.#content_element.contains(target) &&
				!this.#trigger_element.contains(target)
			) {
				this.hide();
			}
		});
		if (this.#escape_cleanup) return;
		const off = on(document, 'keydown', (event) => {
			if (event.key !== 'Escape' || event.defaultPrevented) return;
			// a newer visible popover handles it
			if (escape_stack.at(-1) !== this) return;
			// a modal this popover isn't inside owns Escape (its close request)
			const modal = document.querySelector(':modal');
			if (modal && !(this.#content_element && modal.contains(this.#content_element))) return;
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
		const visible = this.#visible;
		trigger.setAttribute('aria-expanded', visible ? 'true' : 'false');
		if (visible && this.#content_element) {
			const content_id = this.#content_element.id || `popover-content-${create_client_id()}`;
			this.#content_element.id = content_id;
			trigger.setAttribute('aria-controls', content_id);
		} else {
			trigger.removeAttribute('aria-controls');
		}
	}

	/**
	 * Names the content by the trigger (`aria-labelledby`) unless the content
	 * already carries a name of its own.
	 */
	#label_content(): void {
		const content = this.#content_element;
		const trigger = this.#trigger_element;
		if (!content || !trigger) return;
		if (content.hasAttribute('aria-label') || content.hasAttribute('aria-labelledby')) return;
		const trigger_id = trigger.id || `popover-trigger-${create_client_id()}`;
		trigger.id = trigger_id;
		content.setAttribute('aria-labelledby', trigger_id);
	}
}
