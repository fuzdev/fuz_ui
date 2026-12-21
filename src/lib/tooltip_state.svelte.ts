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
 *   once when the trigger takes focus from the keyboard (`:focus-visible`,
 *   which a text field matches however it took focus). A touch shows none
 *   otherwise: a tap acts, and a long press belongs to the context menu.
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
 * before a `Popover`'s, and it prevents the default, which an enclosing
 * layer skips: a `Popover` or `AppShell`'s overlay stays open, and a modal
 * `<dialog>` too, since a canceled `keydown` is no close request (HTML's
 * "close requests", from the living standard). An Escape another listener
 * already prevented is left alone, and so is one while a modal the trigger
 * isn't inside is open.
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
import { place_at_anchor } from './anchor_placement.ts';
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
 * The states `tooltip` made, whose trigger carries the text as an attribute
 * where others reference the content, and whose content moves on show to
 * wherever its trigger can reach it.
 */
const made_by_tooltip: WeakSet<TooltipState> = new WeakSet();

const create_client_id = (): string => Math.random().toString(36).substring(2);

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
 * Options for a `TooltipState`.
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
	 * Whether the tooltip can't show.
	 * @default false
	 */
	disabled?: boolean | undefined;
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
	/** The trigger has the keyboard's focus, since it last took it. */
	#focused = false;

	#show_timer: ReturnType<typeof setTimeout> | undefined;
	#hide_timer: ReturnType<typeof setTimeout> | undefined;
	#stop_placing: (() => void) | undefined;
	#escape_cleanup: (() => void) | undefined;

	/** What the trigger carries for the content: the element, the attribute, and the id in it. */
	#link: { trigger: Element; attribute: string; id: string } | null = null;

	constructor(options?: TooltipOptions) {
		this.position = options?.position ?? 'top';
		this.align = options?.align ?? 'center';
		this.delay = options?.delay ?? TOOLTIP_DELAY_DEFAULT;
		this.label = options?.label ?? false;
		this.#disabled = options?.disabled ?? false;
	}

	/**
	 * Shows the tooltip now, hiding any other that's visible. No-ops when
	 * already visible or `disabled`.
	 *
	 * @mutates `this`
	 */
	show(): void {
		this.#clear_timers();
		if (this.#visible || this.#disabled) return;
		if (visible_tooltip && visible_tooltip !== this) visible_tooltip.hide();
		visible_tooltip = this;
		this.#visible = true;
		this.#open_content();
		this.#escape_cleanup = on(
			document,
			'keydown',
			(event) => {
				if (event.key !== 'Escape' || event.defaultPrevented) return;
				// a modal the trigger isn't inside owns Escape (its close request)
				const modal = document.querySelector(':modal');
				if (modal && !(this.#trigger_element && modal.contains(this.#trigger_element))) return;
				event.preventDefault();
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
		if (!this.#visible) return;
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
				if (this.#focused || !focus_is_visible(event.target as Element)) return;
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
		if (!node.id) node.id = `tooltip-${create_client_id()}`;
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
		// untracked, so showing and hiding don't rerun the attachment
		if (untrack(() => this.#visible)) this.#open_content();
		return () => {
			for (const cleanup of cleanups) cleanup();
			// a newer content node owns the state now
			if (this.#content_element !== node) return;
			// with nothing left to show: a visible state without content would still
			// take the next Escape, and keep other tooltips from their delay
			if (this.#visible) this.hide();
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
		if (this.#visible || this.#disabled || this.#show_timer !== undefined) return;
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
		if (!this.#visible) return;
		clearTimeout(this.#hide_timer);
		this.#hide_timer = setTimeout(() => {
			this.#hide_timer = undefined;
			if (!this.#hover_trigger && !this.#hover_content && !this.#focused) this.hide();
		}, TOOLTIP_HIDE_DELAY);
	}

	#open_content(): void {
		const node = this.#content_element;
		if (!node || this.#stop_placing) return;
		if (made_by_tooltip.has(this)) {
			// inside the trigger's modal dialog or popover, when it has one: outside a
			// modal the content is inert, so the pointer couldn't rest on it, and
			// outside a popover a click on it would be an outside click
			const host = this.#trigger_element?.closest('dialog, [popover]') ?? document.body;
			// moved before it shows: moving a shown popover hides it
			if (node.parentNode !== host) host.appendChild(node);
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
	 * elements are attached. A state `tooltip` made adds none: its trigger
	 * has the text itself.
	 */
	#link_trigger(): void {
		const trigger = this.#trigger_element;
		const content = this.#content_element;
		if (!trigger || !content || made_by_tooltip.has(this)) return;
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
	'aria-label'?: string;
	/** The text, without `label`: a description of the element. */
	'aria-description'?: string;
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
 * that one to win. Empty text gives no tooltip: no props at all for an empty
 * string, and from a function, no attribute and nothing shown while it
 * returns one.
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
	const to_text = typeof content === 'function' ? content : null;
	// untracked, so text from a function doesn't have the spread evaluated again
	const initial_text = to_text ? untrack(to_text) : (content as string);
	const props: TooltipProps = {
		[createAttachmentKey()]: (node) => {
			const state = new TooltipState(options);
			made_by_tooltip.add(state);
			let surface: Record<string, unknown> | undefined;
			const mount_surface = (event: Event): void => {
				// nothing that can't show it: a touch, or a disabled tooltip
				if (surface || state.disabled) return;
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
								return to_text ? to_text() : (content as string);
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
			// text from a function changes in place, on the element too, and with
			// none there's no tooltip
			if (to_text) {
				cleanups.push(
					$effect.root(() => {
						$effect(() => {
							const text = to_text();
							if (text) {
								node.setAttribute(attribute, text);
							} else {
								node.removeAttribute(attribute);
							}
							untrack(() => (state.disabled = !text || !!options?.disabled));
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
	// in the markup, so a server render carries it
	if (initial_text) props[attribute] = initial_text;
	return props;
};
