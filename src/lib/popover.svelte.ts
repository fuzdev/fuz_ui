/**
 * Popover state class with trigger and content attachments.
 *
 * `Popover` manages visibility, positioning, outside-click and Escape
 * dismissal, and ARIA attributes. The `trigger` and `content` attachments
 * wire up the DOM via Svelte's `{@attach}` directive.
 *
 * While visible, the trigger carries `aria-expanded="true"` and
 * `aria-controls` naming the content (cleared on hide, when the content
 * usually leaves the DOM), and the content — `role="dialog"` unless it sets
 * its own role — is `aria-labelledby` the trigger unless it carries its own
 * name. Escape hides the popover while it's visible, returning focus to the
 * trigger when focus was inside the content. The listener is on `document`,
 * so it runs before `window` listeners, and it prevents the default — so an
 * enclosing layer that skips handled Escapes, like `AppShell`'s narrow
 * overlay, stays open, and only the popover closes. An Escape another
 * listener already prevented is left alone. With several popovers visible,
 * only the newest handles Escape, so nested ones close innermost first. While
 * a modal (`:modal`) is open, a popover outside it leaves Escape to the modal;
 * a popover inside the modal still closes first.
 *
 * The content is held against the trigger by `place_at_anchor`: in the top
 * layer, as a `popover="manual"`, so it paints over everything else and no
 * ancestor's `overflow` clips it, and following the trigger while open. It
 * sits at `position`, unless that side would put it past the viewport and
 * the opposite side has room: then it sits there. Likewise, when its
 * alignment would push it out sideways, it takes the first of `start`,
 * `end`, and `center` that fits, or slides along its side into view when
 * none does. Nothing limits its height: content that can outgrow the
 * viewport needs a `max-height` and an `overflow` of its own, since it's
 * `fixed` and the page doesn't scroll to it. Render it beside the trigger, so it's
 * inside whatever modal `<dialog>` the trigger is in, and reset the
 * browser's `[popover]` style on it (see `anchor_placement.ts`), as
 * `PopoverButton` does.
 *
 * For the common button + popover pattern, see `PopoverButton`.
 *
 * @example
 * ```svelte
 * <script lang="ts">
 * 	import {Popover} from '@fuzdev/fuz_ui/popover.svelte.ts';
 *
 * 	const popover = new Popover();
 * </script>
 *
 * <button type="button" {@attach popover.trigger({position: 'bottom', align: 'center'})}>
 * 	toggle
 * </button>
 * {#if popover.visible}
 * 	<div class="popover" {@attach popover.content()}>
 * 		<button type="button" onclick={() => popover.hide()}>close</button>
 * 	</div>
 * {/if}
 *
 * <style>
 * 	.popover {
 * 		border: none;
 * 		padding: var(--space_md);
 * 		overflow: visible;
 * 		color: inherit;
 * 		background-color: var(--shade_00);
 * 	}
 * </style>
 * ```
 *
 * @example
 * ```ts
 * // programmatic control with callbacks
 * const popover = new Popover({
 * 	position: 'right',
 * 	align: 'start',
 * 	offset: '8px',
 * 	disable_outside_click: true,
 * 	onshow: () => console.log('opened'),
 * 	onhide: () => console.log('closed'),
 * });
 *
 * popover.show();
 * popover.toggle();
 * popover.hide();
 * ```
 *
 * @module
 */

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
 * Parameters for configuring the popover.
 */
export interface PopoverParameters {
	/** Position of the popover relative to its trigger. */
	position?: Position;
	/** Alignment along the position edge. */
	align?: Alignment;
	/** Distance from the position. */
	offset?: string;
	/** Whether to disable closing when clicking outside. */
	disable_outside_click?: boolean;
	/** Whether it can't open: setting it hides an open popover. */
	disabled?: boolean;
	/** Custom class for the popover content. */
	popover_class?: string;
	/** Optional callback when popover is shown. */
	onshow?: () => void;
	/** Optional callback when popover is hidden. */
	onhide?: () => void;
}

/**
 * Parameters for the popover content attachment.
 */
export interface PopoverContentParameters extends PopoverParameters {}

/**
 * Class that manages state and provides actions for popovers.
 */
export class Popover {
	/** Whether the popover is currently visible. */
	visible = $state.raw(false);

	/**
	 * Requested position of the popover relative to its trigger; the content
	 * sits on the opposite side when this one has no room.
	 */
	position: Position = $state.raw('bottom');

	/** Alignment along the position edge. */
	align: Alignment = $state.raw('center');

	/** Distance from the position. */
	offset = $state.raw('0');

	/** Whether to disable closing when clicking outside. */
	disable_outside_click = $state.raw(false);

	#disabled = $state.raw(false);
	/** Whether it can't open; set through `update`, which hides an open popover. */
	get disabled(): boolean {
		return this.#disabled;
	}

	/** Custom class for the popover. */
	popover_class = $state.raw('');

	/** Reference to the trigger element. */
	#trigger_element: HTMLElement | null = null;

	/** Reference to the content element. */
	#content_element: HTMLElement | null = null;

	/** Onshow callback. */
	#onshow: (() => void) | undefined = undefined;

	/** Onhide callback. */
	#onhide: (() => void) | undefined = undefined;

	/** Cleanup function for document click handler. */
	#document_click_cleanup: (() => void) | undefined = undefined;

	/** Cleanup function for the document Escape handler. */
	#escape_cleanup: (() => void) | undefined = undefined;

	constructor(params?: PopoverParameters) {
		if (params) {
			this.update(params);
		}
	}

	/**
	 * Sets up or removes the document click handler based on current state.
	 */
	#manage_outside_click(): void {
		// If we should have an outside click handler but don't, add one
		if (this.visible && !this.disable_outside_click && !this.#document_click_cleanup) {
			this.#document_click_cleanup = on(document, 'click', (event) => {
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
		}
		// If we shouldn't have an outside click handler but do, remove it
		else if ((!this.visible || this.disable_outside_click) && this.#document_click_cleanup) {
			this.#document_click_cleanup();
			this.#document_click_cleanup = undefined;
		}
	}

	/**
	 * Registers the document Escape handler while visible, removes it otherwise.
	 */
	#manage_escape(): void {
		if (this.visible && !this.#escape_cleanup) {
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
		} else if (!this.visible && this.#escape_cleanup) {
			this.#escape_cleanup();
			this.#escape_cleanup = undefined;
		}
	}

	/**
	 * Updates the popover configuration. Swaps `popover_class` on the live
	 * content element when supplied and re-syncs the outside-click handler
	 * if `disable_outside_click` changed.
	 *
	 * @mutates `this`
	 */
	update(params: PopoverParameters): void {
		// Store the old class before updating
		const old_class = this.popover_class;
		const old_disable_outside_click = this.disable_outside_click;

		// Update properties
		if (params.position !== undefined) this.position = params.position;
		if (params.align !== undefined) this.align = params.align;
		if (params.offset !== undefined) this.offset = params.offset;
		if (params.popover_class !== undefined) this.popover_class = params.popover_class;
		if (params.disable_outside_click !== undefined)
			this.disable_outside_click = params.disable_outside_click;
		if (params.disabled !== undefined) this.#disabled = params.disabled;

		// Update classes on content element if it exists and class changed
		if (
			this.#content_element &&
			params.popover_class !== undefined &&
			old_class !== params.popover_class
		) {
			// Remove old class if it exists
			if (old_class) {
				this.#content_element.classList.remove(old_class);
			}

			// Add new class if it exists
			if (this.popover_class) {
				this.#content_element.classList.add(this.popover_class);
			}
		}

		// Update outside click handler if disable_outside_click changed
		if (
			params.disable_outside_click !== undefined &&
			old_disable_outside_click !== this.disable_outside_click
		) {
			this.#manage_outside_click();
		}

		if (params.onshow !== undefined) this.#onshow = params.onshow;
		if (params.onhide !== undefined) this.#onhide = params.onhide;

		if (this.#disabled) this.hide();

		// Update ARIA attributes on trigger if it exists
		this.#update_trigger_aria_attributes();

		// Note: We don't directly manipulate visibility with style properties
		// to allow Svelte transitions to work properly
	}

	/**
	 * Updates ARIA attributes and state for accessibility: `aria-expanded`
	 * always, and `aria-controls` only while visible with content attached.
	 */
	#update_trigger_aria_attributes(): void {
		if (!this.#trigger_element) return;
		this.#trigger_element.setAttribute('aria-expanded', this.visible ? 'true' : 'false');
		if (this.visible && this.#content_element) {
			const content_id = this.#content_element.id || `popover-content-${create_client_id()}`;
			this.#content_element.id = content_id;
			this.#trigger_element.setAttribute('aria-controls', content_id);
		} else {
			this.#trigger_element.removeAttribute('aria-controls');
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

	/**
	 * Shows the popover, registering the outside-click handler and updating
	 * `aria-expanded` on the trigger. No-ops when already visible or
	 * `disabled`.
	 *
	 * @mutates `this`
	 */
	show(): void {
		if (this.visible || this.#disabled) return;

		this.visible = true;

		this.#manage_outside_click();
		this.#manage_escape();
		this.#update_trigger_aria_attributes();

		if (this.#onshow) this.#onshow();
	}

	/**
	 * Hides the popover, removing the outside-click handler. No-ops when
	 * already hidden.
	 *
	 * @mutates `this`
	 */
	hide(): void {
		if (!this.visible) return;

		this.visible = false;

		this.#manage_outside_click();
		this.#manage_escape();
		this.#update_trigger_aria_attributes();

		if (this.#onhide) this.#onhide();
	}

	/**
	 * Toggles the popover visibility, or sets it to the given value.
	 *
	 * @param visible - desired visibility (defaults to the inverse of current)
	 * @mutates `this`
	 */
	toggle(visible = !this.visible): void {
		if (visible) {
			this.show();
		} else {
			this.hide();
		}
	}

	/**
	 * Attachment factory for the trigger element that shows/hides the popover.
	 */
	trigger = (params?: PopoverParameters): Attachment<HTMLElement> => {
		return (node) => {
			this.#trigger_element = node;

			if (params) {
				this.update(params);
			}

			this.#update_trigger_aria_attributes();
			this.#label_content();

			const click_handler = on(node, 'click', (e) => {
				swallow(e);
				this.toggle();
			});

			return () => {
				click_handler();
				if (this.#trigger_element === node) {
					this.#trigger_element = null;
				}
			};
		};
	};

	/**
	 * Attachment factory for the popover content element, which it shows in
	 * the top layer and holds against the trigger.
	 */
	content = (params?: PopoverContentParameters): Attachment<HTMLElement> => {
		return (node) => {
			this.#content_element = node;

			if (params) {
				this.update(params);
			}

			if (this.popover_class) {
				node.classList.add(this.popover_class);
			}

			// the trigger is read on every frame, so one that attaches later is picked up
			const stop_placing = place_at_anchor(() => ({
				anchor: this.#trigger_element,
				position: this.position,
				align: this.align,
				offset: this.offset
			}))(node);
			this.#manage_outside_click();
			this.#manage_escape();

			if (!node.hasAttribute('role')) {
				node.setAttribute('role', 'dialog');
			}
			this.#label_content();
			this.#update_trigger_aria_attributes();

			return () => {
				stop_placing?.();

				if (this.popover_class) {
					node.classList.remove(this.popover_class);
				}

				// a newer content node owns the listeners now
				if (this.#content_element !== node) return;

				if (this.#document_click_cleanup) {
					this.#document_click_cleanup();
					this.#document_click_cleanup = undefined;
				}
				if (this.#escape_cleanup) {
					this.#escape_cleanup();
					this.#escape_cleanup = undefined;
				}

				this.#content_element = null;
				this.#update_trigger_aria_attributes();
			};
		};
	};
}
