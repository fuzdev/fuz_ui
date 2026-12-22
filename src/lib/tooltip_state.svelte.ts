/**
 * Tooltip state class with trigger and content attachments, and `tooltip`,
 * the props that give an element a tooltip of text.
 *
 * A tooltip is a small popup of text about an element, shown while the
 * pointer rests on the element or the keyboard's focus is on it. It follows
 * the ARIA Authoring Practices tooltip pattern
 * (https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/) and WCAG's content on
 * hover or focus (https://www.w3.org/TR/WCAG22/#content-on-hover-or-focus):
 *
 * - It shows after `delay` when a mouse or pen enters the trigger, and at
 *   once when the trigger takes the keyboard's focus (`:focus-visible`), but
 *   not when a press or an Escape brought the focus there: a click into a
 *   text field shows none, nor does a closing dialog handing the focus back.
 *   A touch shows none: a tap acts, and a long press belongs to the context
 *   menu.
 * - It stays while the pointer is over the trigger or the tooltip itself, or
 *   the focus is on the trigger, with no timeout, and hides when both have
 *   left. The pointer has `TOOLTIP_HIDE_DELAY` to cross the gap between them.
 * - Escape hides it without moving the pointer or the focus, and so does
 *   pressing or activating the trigger. Then it stays hidden until the
 *   pointer or the focus leaves and returns.
 * - One tooltip shows at a time, across every `TooltipState` on the page,
 *   and for `TOOLTIP_WARM_DURATION` after one hides the next shows without
 *   its delay, so the pointer can run along a toolbar.
 * - It never takes focus, so it holds nothing to interact with: text and
 *   formatting only. Content with a link or a button is a `Popover`.
 *
 * The tooltip describes its trigger, or names it with the `label` option,
 * which is the one for an icon-only button. A trigger with a tooltip takes
 * no `title`, which would show the browser's own beside it. How the trigger
 * carries the text depends on the form:
 *
 * - `tooltip(text)` returns props to spread on the element: the text as its
 *   `aria-description`, or its `aria-label` with `label`, and the attachment
 *   that shows it. The text is in the markup, so a server render carries it
 *   and it stands where scripts don't run. The visible surface is mounted
 *   when the pointer or the focus first arrives, and is hidden from
 *   assistive technology, which has the attribute.
 * - A `TooltipState` with a `Tooltip` of your own, for content with
 *   formatting, references the content element: `aria-describedby`, or
 *   `aria-labelledby` with `label`. The reference stands while the tooltip
 *   is hidden, since the element stays in the document, and is written when
 *   the attachments run, so a server-rendered trigger carries none until
 *   then.
 *
 * `aria-description` is ARIA 1.3's (https://w3c.github.io/aria/, the
 * editor's draft).
 *
 * The Escape listener is on `document` in the capture phase, so it runs
 * before a `Popover`'s. Inside a popover, one Escape hides the tooltip and
 * goes on to close the popover. Anywhere else it prevents the default, which
 * an enclosing layer skips: `AppShell`'s overlay stays open, and a modal
 * `<dialog>` too, since a canceled `keydown` is no close request (HTML's
 * "close requests", from the living standard). It leaves alone an Escape
 * another listener already prevented, one while a modal the trigger isn't
 * inside is open, and one while the tooltip is out of view with its trigger.
 *
 * In a menu, first consider writing the text in the row itself. A tooltip
 * there takes a `position` to the side, since above or below it covers the
 * next row and holds the pointer that moves onto it. If the menu closes when
 * the pointer leaves it, make the menu a popover (`place_at_anchor`, or
 * `popover="manual"`): `tooltip` mounts its surface inside a popover, and
 * otherwise in `document.body`, where reaching it leaves the menu.
 *
 * The content is held against the trigger by `place_at_anchor`: in the top
 * layer, above the trigger unless that side has no room, with the content
 * element's `margin` as the gap.
 *
 * @example
 * ```svelte
 * <script lang="ts">
 * 	import {tooltip} from '@fuzdev/fuz_ui/tooltip_state.svelte.ts';
 * </script>
 *
 * <button type="button" {...tooltip('saves the draft to this browser')}>save</button>
 * <button type="button" class="icon_button" {...tooltip('copy', {label: true})}>
 * 	<Svg data={icon_copy} />
 * </button>
 * ```
 *
 * @example
 * ```svelte
 * <!-- content with formatting: a state of your own and the `Tooltip` surface -->
 * <script lang="ts">
 * 	import {TooltipState} from '@fuzdev/fuz_ui/tooltip_state.svelte.ts';
 * 	import Tooltip from '@fuzdev/fuz_ui/Tooltip.svelte';
 *
 * 	const save_tooltip = new TooltipState({position: 'right'});
 * </script>
 *
 * <button type="button" {@attach save_tooltip.trigger}>save</button>
 * <Tooltip tooltip={save_tooltip}>save the draft <kbd>ctrl</kbd> <kbd>s</kbd></Tooltip>
 * ```
 *
 * @module
 */

import { mount, unmount, untrack } from 'svelte';
import { createAttachmentKey, type Attachment } from 'svelte/attachments';
import { on } from 'svelte/events';

import type { CardinalPosition, Alignment } from './position_helpers.ts';
import { anchored_is_out_of_view, place_at_anchor } from './anchor_placement.ts';
import { create_client_id } from './helpers.ts';
import { insert_in_layer, modal_excludes, to_enclosing_layer } from './top_layer.ts';
import Tooltip from './Tooltip.svelte';

/**
 * How long the pointer rests on a trigger before its tooltip shows, in
 * milliseconds, unless `TooltipOptions.delay` says otherwise.
 */
export const TOOLTIP_DELAY_DEFAULT = 500;

/**
 * How long a tooltip stays after the pointer leaves its trigger or itself,
 * in milliseconds: the time the pointer has to cross from one to the other.
 */
export const TOOLTIP_HIDE_DELAY = 100;

/**
 * How long after a tooltip hides the next one shows without its delay, in
 * milliseconds.
 */
export const TOOLTIP_WARM_DURATION = 300;

/** The one visible tooltip, which the next to show hides. */
let visible_tooltip: TooltipState | null = null;

/** When the last tooltip hid, by `Date.now()`, for the warm window. */
let last_hidden_at = -Infinity;

/**
 * Whether the last input on the page was a press or an Escape. Focus that
 * follows one shows no tooltip, `:focus-visible` or not: a press puts it in
 * a text field, and an Escape returns it to what opened the layer it closed.
 */
let focus_is_quiet = false;

// from the start, and not a first trigger's attaching: the press that mounts
// the trigger comes before it
if (typeof window !== 'undefined') {
	window.addEventListener('keydown', (event) => (focus_is_quiet = event.key === 'Escape'), true);
	window.addEventListener('pointerdown', () => (focus_is_quiet = true), true);
}

/** Whether the focus `element` has is one the browser would show: the keyboard's. */
const focus_is_visible = (element: Element): boolean => {
	try {
		return element.matches(':focus-visible');
	} catch {
		// a browser that doesn't know the selector: show for any focus
		return true;
	}
};

const to_tokens = (element: Element, attribute: string): Array<string> =>
	(element.getAttribute(attribute) ?? '').split(/\s+/).filter(Boolean);

/**
 * Options for `tooltip`, and most of those for a `TooltipState`.
 */
export interface TooltipOptions {
	/**
	 * The side of the trigger the tooltip sits on; it takes the opposite side
	 * when this one has no room.
	 * @default 'top'
	 */
	position?: CardinalPosition | undefined;
	/**
	 * How the tooltip lines up along that side.
	 * @default 'center'
	 */
	align?: Alignment | undefined;
	/**
	 * How long the pointer rests on the trigger before the tooltip shows, in
	 * milliseconds. Focus from the keyboard shows it at once.
	 * @default TOOLTIP_DELAY_DEFAULT
	 */
	delay?: number | undefined;
	/**
	 * Whether the tooltip is the trigger's name (`aria-labelledby`) and not a
	 * description of it (`aria-describedby`): for a trigger with no text of
	 * its own, like an icon-only button. `tooltip` writes the text on the
	 * trigger in place of either reference: its `aria-label` with this, its
	 * `aria-description` without.
	 * @default false
	 */
	label?: boolean | undefined;
	/**
	 * Whether the tooltip can't show. `tooltip` follows a getter here,
	 * `{get disabled() { return open; }}`, in place, where a plain value that
	 * changes has the spread evaluated again.
	 * @default false
	 */
	disabled?: boolean | undefined;
}

/**
 * Options for a `TooltipState`.
 */
export interface TooltipStateOptions extends TooltipOptions {
	/**
	 * Whether the trigger carries the text itself, as `tooltip` writes it, and
	 * the content is a copy for the eye alone. Then the trigger gets no ARIA
	 * reference to the content, and the content moves on show to where the
	 * pointer can reach it: the dialog or popover the trigger is in, or
	 * `document.body`.
	 * @default false
	 */
	text_on_trigger?: boolean | undefined;
}

/**
 * Class that manages a tooltip's state: whether it's visible and where it
 * sits, with the `trigger` and `content` attachments that wire the two
 * elements. The module comment describes the behavior.
 *
 * `visible` and the settings are reactive, so markup can read and bind them.
 * `visible` is only read: the pointer, the focus, and the timers decide it,
 * through `show` and `hide`. What they track (whether the pointer is over
 * the trigger, the pending timers) is private and plain, since nothing
 * renders from it.
 */
export class TooltipState {
	#visible = $state.raw(false);
	/** Whether the tooltip is showing. */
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
	 * The side of the trigger the tooltip sits on; it takes the opposite side
	 * when this one has no room. Like `align`, setting it moves a visible
	 * tooltip on the next frame.
	 */
	position: CardinalPosition = $state.raw()!;

	/** How the tooltip lines up along that side. */
	align: Alignment = $state.raw()!;

	/** How long the pointer rests on the trigger before the tooltip shows, in milliseconds. */
	delay: number = $state.raw()!;

	/**
	 * Whether the tooltip names its trigger, where otherwise it describes it.
	 * Fixed for the state's life: the ARIA reference is written when the
	 * elements attach.
	 */
	readonly label: boolean;

	/** Whether the trigger carries the text itself, and the content is only a copy. */
	readonly #text_on_trigger: boolean;

	#disabled: boolean = $state.raw()!;
	/** Whether the tooltip can't show; setting it hides a visible one. */
	get disabled(): boolean {
		return this.#disabled;
	}
	set disabled(value: boolean) {
		this.#disabled = value;
		if (value) this.hide();
	}

	#trigger_element: HTMLElement | SVGElement | null = null;
	#content_element: HTMLElement | null = null;

	/** The pointer is over the trigger, since it last entered. */
	#hover_trigger = false;
	/** The pointer is over the content. */
	#hover_content = false;
	/** The trigger has focus that shows the tooltip, since it last took it. */
	#focused = false;

	#show_timer: ReturnType<typeof setTimeout> | undefined;
	#hide_timer: ReturnType<typeof setTimeout> | undefined;
	#stop_placing: (() => void) | undefined;
	#escape_cleanup: (() => void) | undefined;

	/** What the trigger carries for the content: the element, the attribute, and the id in it. */
	#link: { trigger: Element; attribute: string; id: string } | null = null;

	constructor(options?: TooltipStateOptions) {
		this.position = options?.position ?? 'top';
		this.align = options?.align ?? 'center';
		this.delay = options?.delay ?? TOOLTIP_DELAY_DEFAULT;
		this.label = options?.label ?? false;
		this.#disabled = options?.disabled ?? false;
		this.#text_on_trigger = options?.text_on_trigger ?? false;
	}

	/**
	 * Shows the tooltip now, hiding any other that's visible. No-ops when
	 * already visible or `disabled`.
	 *
	 * @mutates `this`
	 */
	show(): void {
		this.#clear_timers();
		if (this.#shown || untrack(() => this.#disabled)) return;
		if (visible_tooltip && visible_tooltip !== this) visible_tooltip.hide();
		visible_tooltip = this;
		this.#shown = true;
		this.#visible = true;
		this.#open_content();
		this.#escape_cleanup = on(
			document,
			'keydown',
			(event) => {
				if (event.key !== 'Escape' || event.defaultPrevented) return;
				// out of view with its trigger, so the key is for something else
				if (anchored_is_out_of_view(this.#content_element)) return;
				if (modal_excludes(this.#trigger_element)) return;
				// a popover the trigger is in closes on the same key
				const layer = to_enclosing_layer(this.#trigger_element);
				if (!layer?.hasAttribute('popover')) event.preventDefault();
				this.hide();
			},
			{ capture: true }
		);
	}

	/**
	 * Hides the tooltip now and cancels one about to show. It stays hidden
	 * until the pointer or the focus leaves the trigger and returns, or `show`
	 * is called. No-ops when already hidden.
	 *
	 * @mutates `this`
	 */
	hide(): void {
		this.#clear_timers();
		// what held it open is spent: only a new hover or focus shows it again
		this.#hover_trigger = false;
		this.#hover_content = false;
		this.#focused = false;
		if (!this.#shown) return;
		this.#shown = false;
		this.#visible = false;
		if (visible_tooltip === this) visible_tooltip = null;
		last_hidden_at = Date.now();
		this.#escape_cleanup?.();
		this.#escape_cleanup = undefined;
		this.#close_content();
	}

	/**
	 * Attachment for the element the tooltip is about: it shows and hides the
	 * tooltip from the pointer and the focus, and carries the ARIA reference
	 * to the content.
	 */
	trigger: Attachment<HTMLElement | SVGElement> = (node) => {
		this.#trigger_element = node;
		this.#link_trigger();
		// typed for the element event map; an SVG element fires the same events
		const element = node as HTMLElement;
		const cleanups = [
			on(element, 'pointerenter', (event) => {
				if (event.pointerType === 'touch') return;
				this.#hover_trigger = true;
				this.#schedule_show();
			}),
			on(element, 'pointerleave', () => {
				this.#hover_trigger = false;
				this.#schedule_hide();
			}),
			// in the capture phase, so a listener here that swallows the event,
			// like `Popover.trigger`'s, doesn't keep these from running
			on(element, 'pointerdown', () => this.hide(), { capture: true }),
			on(
				element,
				'click',
				(event) => {
					// from the keyboard; a pointer's click follows its `pointerdown`, and
					// would hide what the focus of a text field just showed
					if (event.detail === 0) this.hide();
				},
				{ capture: true }
			),
			on(element, 'focusin', (event) => {
				if (this.#focused || focus_is_quiet) return;
				if (!focus_is_visible(event.target as Element)) return;
				this.#focused = true;
				this.show();
			}),
			on(element, 'focusout', (event) => {
				if (event.relatedTarget instanceof Node && node.contains(event.relatedTarget)) return;
				this.#focused = false;
				if (!this.#hover_trigger && !this.#hover_content) this.hide();
			})
		];
		return () => {
			for (const cleanup of cleanups) cleanup();
			// a newer trigger owns the state now
			if (this.#trigger_element !== node) return;
			this.hide();
			this.#unlink_trigger();
			this.#trigger_element = null;
		};
	};

	/**
	 * Attachment for the tooltip's content element, which it shows in the top
	 * layer and holds against the trigger while visible. The element gets
	 * `role="tooltip"` and an id unless it has its own, and stays in the
	 * document while hidden, which is the caller's to do (the `hidden`
	 * attribute, from `visible`), as `Tooltip` does. Detaching it hides the
	 * tooltip.
	 */
	content: Attachment<HTMLElement> = (node) => {
		// an older content node gives up its place, so this one can take it
		if (this.#content_element && this.#content_element !== node) this.#close_content();
		this.#content_element = node;
		if (!node.hasAttribute('role')) node.setAttribute('role', 'tooltip');
		if (!node.id) node.id = create_client_id('tooltip');
		this.#link_trigger();
		const cleanups = [
			on(node, 'pointerenter', (event) => {
				if (event.pointerType === 'touch') return;
				this.#hover_content = true;
				clearTimeout(this.#hide_timer);
				this.#hide_timer = undefined;
			}),
			on(node, 'pointerleave', () => {
				this.#hover_content = false;
				this.#schedule_hide();
			})
		];
		if (this.#shown) this.#open_content();
		return () => {
			for (const cleanup of cleanups) cleanup();
			// a newer content node owns the state now
			if (this.#content_element !== node) return;
			// with nothing left to show: a visible state without content would still
			// take the next Escape, and keep other tooltips from their delay
			if (this.#shown) this.hide();
			this.#unlink_trigger();
			this.#content_element = null;
		};
	};

	#clear_timers(): void {
		clearTimeout(this.#show_timer);
		this.#show_timer = undefined;
		clearTimeout(this.#hide_timer);
		this.#hide_timer = undefined;
	}

	/** Shows after the delay, or at once while tooltips are warm. */
	#schedule_show(): void {
		clearTimeout(this.#hide_timer);
		this.#hide_timer = undefined;
		if (this.#shown || this.#disabled || this.#show_timer !== undefined) return;
		const warm = visible_tooltip !== null || Date.now() - last_hidden_at < TOOLTIP_WARM_DURATION;
		if (warm || this.delay <= 0) {
			this.show();
			return;
		}
		this.#show_timer = setTimeout(() => {
			this.#show_timer = undefined;
			if (this.#hover_trigger) this.show();
		}, this.delay);
	}

	/** Hides once the pointer has had its time to reach the trigger or the content again. */
	#schedule_hide(): void {
		clearTimeout(this.#show_timer);
		this.#show_timer = undefined;
		if (!this.#shown) return;
		clearTimeout(this.#hide_timer);
		this.#hide_timer = setTimeout(() => {
			this.#hide_timer = undefined;
			if (!this.#hover_trigger && !this.#hover_content && !this.#focused) this.hide();
		}, TOOLTIP_HIDE_DELAY);
	}

	#open_content(): void {
		const node = this.#content_element;
		if (!node || this.#stop_placing) return;
		if (this.#text_on_trigger) {
			const layer = to_enclosing_layer(this.#trigger_element);
			if (layer) {
				insert_in_layer(layer, node);
			} else if (node.parentNode !== document.body) {
				document.body.append(node);
			}
		}
		this.#stop_placing =
			place_at_anchor(() => ({
				anchor: this.#trigger_element,
				position: this.position,
				align: this.align
			}))(node) ?? undefined;
	}

	#close_content(): void {
		this.#stop_placing?.();
		this.#stop_placing = undefined;
		const node = this.#content_element;
		// jsdom and older browsers have no Popover API
		if (node?.hidePopover && node.isConnected && node.matches(':popover-open')) {
			node.hidePopover();
		}
	}

	/**
	 * Adds the content's id to the trigger's `aria-describedby`, or
	 * `aria-labelledby` with `label`, beside any ids already there, once both
	 * elements are attached. With `text_on_trigger` there's none to add.
	 */
	#link_trigger(): void {
		const trigger = this.#trigger_element;
		const content = this.#content_element;
		if (!trigger || !content || this.#text_on_trigger) return;
		const attribute = this.label ? 'aria-labelledby' : 'aria-describedby';
		const id = content.id;
		const link = this.#link;
		if (link && link.trigger === trigger && link.attribute === attribute && link.id === id) return;
		this.#unlink_trigger();
		const tokens = to_tokens(trigger, attribute);
		if (!tokens.includes(id)) tokens.push(id);
		trigger.setAttribute(attribute, tokens.join(' '));
		this.#link = { trigger, attribute, id };
	}

	#unlink_trigger(): void {
		const link = this.#link;
		if (!link) return;
		this.#link = null;
		const tokens = to_tokens(link.trigger, link.attribute).filter((token) => token !== link.id);
		if (tokens.length) {
			link.trigger.setAttribute(link.attribute, tokens.join(' '));
		} else {
			link.trigger.removeAttribute(link.attribute);
		}
	}
}

/**
 * What `tooltip` returns, to spread on an element: the text as an ARIA
 * attribute, and the attachment that shows it.
 */
export interface TooltipProps {
	/** The text, with `label`: the element's name. */
	'aria-label'?: string | undefined;
	/** The text, without `label`: a description of the element. */
	'aria-description'?: string | undefined;
	[attachment_key: symbol]: Attachment<HTMLElement | SVGElement>;
}

/**
 * Gives an element a tooltip of text, as props to spread on it:
 * `<button {...tooltip('copy')}>`. The text goes on the element as its
 * `aria-description`, or as its `aria-label` with the `label` option, so
 * it's in the server render and is written once, and the attachment beside
 * it shows the tooltip.
 *
 * Each element gets a `TooltipState` of its own. Its `Tooltip` is mounted
 * when the pointer or the focus first arrives, in `document.body`, and moves
 * on show into the element's modal `<dialog>` or popover when it has one.
 *
 * The spread is evaluated again, hiding a visible tooltip, when state its
 * arguments read changes. Pass the text as a function to change it in place.
 * Spread it before an `aria-label` or `aria-description` of your own for
 * that one to win, over text from a function too. Empty text gives no
 * tooltip: no props at all for an empty string, and from a function, no
 * attribute and nothing shown while it returns one.
 *
 * @param content - the tooltip's text, or a function returning it
 * @param options - where it sits, its delay, and whether it names the element
 */
export const tooltip = (
	content: string | (() => string),
	options?: TooltipOptions
): TooltipProps => {
	if (content === '') return {};
	const attribute = options?.label ? 'aria-label' : 'aria-description';
	const text_changes = typeof content === 'function';
	const to_text = text_changes ? content : () => content;
	const props: TooltipProps = {
		[createAttachmentKey()]: (node) => {
			// untracked, so a getter in the options doesn't rerun the attachment
			const state = untrack(() => new TooltipState({ ...options, text_on_trigger: true }));
			let surface: Record<string, unknown> | undefined;
			const mount_surface = (event: Event): void => {
				// nothing that can't show it: a touch, quiet focus, or a disabled tooltip
				if (surface || state.disabled) return;
				if (event.type === 'focusin' && focus_is_quiet) return;
				if (event instanceof PointerEvent && event.pointerType === 'touch') return;
				// untracked, so nothing the mount reads reruns what called it
				surface = untrack(() =>
					mount(Tooltip, {
						target: document.body,
						props: {
							tooltip: state,
							// the element has the text, so this copy is for the eye alone
							'aria-hidden': 'true',
							get text() {
								return to_text();
							}
						}
					})
				);
			};
			// ahead of the state's own listeners, so the content is there to show
			const cleanups = [
				on(node as HTMLElement, 'pointerenter', mount_surface),
				on(node as HTMLElement, 'focusin', mount_surface)
			];
			const detach = state.trigger(node);
			// with no text there's no tooltip, which text from a function can come to,
			// and a `disabled` getter is followed the same way
			if (text_changes || (options && 'disabled' in options)) {
				cleanups.push(
					$effect.root(() => {
						$effect(() => {
							state.disabled = !to_text() || !!options?.disabled;
						});
					})
				);
			}
			return () => {
				for (const cleanup of cleanups) cleanup();
				detach?.();
				if (surface) void unmount(surface);
			};
		}
	};
	// A getter, so the spread reads the text and writes it again when it changes,
	// after the call that made these props, which isn't evaluated again and keeps
	// its attachment. In the markup, so a server render carries it.
	Object.defineProperty(props, attribute, {
		enumerable: true,
		configurable: true, // Svelte redefines it when it merges props for a component
		get: () => to_text() || undefined
	});
	return props;
};
