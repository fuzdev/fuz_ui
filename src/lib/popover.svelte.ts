/**
 * Popover state class with trigger, content, and container attachments.
 *
 * `Popover` manages visibility, positioning, outside-click and Escape
 * dismissal, and ARIA attributes. The `trigger`, `content`, and `container`
 * attachments wire up the DOM via Svelte's `{@attach}` directive.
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
 * The content opens at `position`, unless that side would cut it off — past
 * the viewport or an ancestor that clips overflow, like the last row of a
 * scrolling table — and the opposite side has room: then it opens there.
 * Likewise, when its alignment would push it out sideways, it takes the
 * first of `start`, `end`, and `center` that fits. Both are decided once,
 * when the content attaches.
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
 * <div class="relative" {@attach popover.container}>
 * 	<button type="button" {@attach popover.trigger({position: 'bottom', align: 'center'})}>
 * 		toggle
 * 	</button>
 * 	{#if popover.visible}
 * 		<div {@attach popover.content({position: 'bottom', align: 'center'})}>
 * 			<button type="button" onclick={() => popover.hide()}>close</button>
 * 		</div>
 * 	{/if}
 * </div>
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

import {
	type Position,
	type Alignment,
	type BoxEdges,
	generate_position_styles,
	position_flip_to_fit,
	align_shift_to_fit
} from './position_helpers.ts';

const create_client_id = (): string => Math.random().toString(36).substring(2);

/**
 * The visible area around `node`: the viewport, narrowed on each axis by
 * every ancestor whose overflow on that axis isn't `visible`, up to the
 * first that's fixed or in the top layer (a modal `<dialog>`), which the
 * ancestors past it don't clip.
 */
const to_visible_bounds = (node: HTMLElement): BoxEdges => {
	const bounds = { top: 0, left: 0, bottom: window.innerHeight, right: window.innerWidth };
	for (let el = node.parentElement; el && el !== document.body; el = el.parentElement) {
		const style = getComputedStyle(el);
		const clips_y = style.overflowY !== 'visible';
		const clips_x = style.overflowX !== 'visible';
		if (clips_y || clips_x) {
			const rect = el.getBoundingClientRect();
			if (clips_y) {
				const top = rect.top + el.clientTop;
				bounds.top = Math.max(bounds.top, top);
				bounds.bottom = Math.min(bounds.bottom, top + el.clientHeight);
			}
			if (clips_x) {
				const left = rect.left + el.clientLeft;
				bounds.left = Math.max(bounds.left, left);
				bounds.right = Math.min(bounds.right, left + el.clientWidth);
			}
		}
		if (style.position === 'fixed' || el.matches(':modal, :popover-open')) break;
	}
	return bounds;
};

/**
 * The position and alignment `node` should take: `position`, or its opposite
 * when `node` overflows the visible area there and fits on the other side,
 * and `align`, or another alignment when `node` overflows sideways. Measures
 * the content with the `offset*` properties, which ignore transforms, so an
 * intro transition's scale and the centering translate don't skew it (the
 * anchor's rect still counts an ancestor's transform). Assumes the
 * container is positioned, so it's the content's `offsetParent`.
 */
const to_fitted_placement = (
	node: HTMLElement,
	position: Position,
	align: Alignment
): { position: Position; align: Alignment } => {
	if (position === 'center' || position === 'overlay') return { position, align };
	const anchor_element = node.offsetParent;
	if (!(anchor_element instanceof HTMLElement)) return { position, align };
	const anchor_rect = anchor_element.getBoundingClientRect();
	const anchor: BoxEdges = {
		top: anchor_rect.top,
		right: anchor_rect.right,
		bottom: anchor_rect.bottom,
		left: anchor_rect.left
	};
	// `offsetTop`/`offsetLeft` count from the anchor's padding edge
	const top = anchor.top + anchor_element.clientTop + node.offsetTop;
	const left = anchor.left + anchor_element.clientLeft + node.offsetLeft;
	const content: BoxEdges = {
		top,
		left,
		bottom: top + node.offsetHeight,
		right: left + node.offsetWidth
	};
	const bounds = to_visible_bounds(node);
	return {
		position: position_flip_to_fit(position, content, anchor, bounds),
		align: align_shift_to_fit(position, align, content, anchor, bounds)
	};
};

/**
 * The popovers listening for Escape, oldest first — only the last one handles
 * it. Each enters on show (or on content attach while visible) and leaves on
 * hide or content teardown.
 */
const escape_stack: Array<Popover> = [];

// TODO refactor to use the builtin Popover API, but needs to use absolute positioning still because the anchor API isn't supported enough yet
// https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/popover
// https://developer.mozilla.org/en-US/docs/Web/API/Popover_API
// https://caniuse.com/css-anchor-positioning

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
export interface PopoverContentParameters extends PopoverParameters {
	// the container reference is managed internally through the `container` attachment
}

/**
 * Class that manages state and provides actions for popovers.
 */
export class Popover {
	/** Whether the popover is currently visible. */
	visible = $state.raw(false);

	/**
	 * Requested position of the popover relative to its trigger; the content
	 * opens on the opposite side when this one has no room.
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

	/** Reference to the container element. */
	#container_element: HTMLElement | null = null;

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
					!this.#trigger_element.contains(target) &&
					(!this.#container_element || !this.#container_element.contains(target))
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
	 * Attachment for the container element.
	 */
	container: Attachment<HTMLElement> = (node) => {
		this.#container_element = node;

		return () => {
			if (this.#container_element === node) {
				this.#container_element = null;
			}
		};
	};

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
	 * Attachment factory for the popover content element.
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

			node.style.position = 'absolute';
			node.style.zIndex = '10';

			const update_node_position = (position: Position, align: Alignment) => {
				const styles = generate_position_styles(position, align, this.offset);

				const position_props = [
					'top',
					'bottom',
					'left',
					'right',
					'transform',
					'transform-origin',
					'width',
					'height'
				];
				for (const prop of position_props) {
					node.style.removeProperty(prop);
				}

				for (const key in styles) {
					node.style.setProperty(key, styles[key]!);
				}
			};

			update_node_position(this.position, this.align);
			// opens on the other side when its own would cut it off, as on the last row
			// of a scrolling table, and aligns to fit sideways; decided once, at open
			const fitted = to_fitted_placement(node, this.position, this.align);
			if (fitted.position !== this.position || fitted.align !== this.align) {
				update_node_position(fitted.position, fitted.align);
			}
			this.#manage_outside_click();
			this.#manage_escape();

			if (!node.hasAttribute('role')) {
				node.setAttribute('role', 'dialog');
			}
			this.#label_content();
			this.#update_trigger_aria_attributes();

			return () => {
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
