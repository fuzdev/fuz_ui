import { is_editable, swallow, inside_editable } from '@fuzdev/fuz_util/dom.ts';
import { EMPTY_OBJECT } from '@fuzdev/fuz_util/object.ts';
import type { Attachment } from 'svelte/attachments';
import { on } from 'svelte/events';
import { untrack, type ComponentProps, type Snippet } from 'svelte';

import { insert_in_layer } from './top_layer.ts';

import {
	contextmenu_open,
	type ContextmenuOpenOptions,
	type ContextmenuState
} from './contextmenu_state.svelte.ts';
import type ContextmenuCopyEntry from './ContextmenuCopyEntry.svelte';
import type ContextmenuLinkEntry from './ContextmenuLinkEntry.svelte';
import type ContextmenuTextEntry from './ContextmenuTextEntry.svelte';
import type ContextmenuSeparator from './ContextmenuSeparator.svelte';

// Constants for default prop values
export const CONTEXTMENU_DEFAULT_OPEN_OFFSET_X = -2;
export const CONTEXTMENU_DEFAULT_OPEN_OFFSET_Y = -2;
export const CONTEXTMENU_DEFAULT_BYPASS_WINDOW = 750;
export const CONTEXTMENU_DEFAULT_BYPASS_MOVE_TOLERANCE = 11;
export const CONTEXTMENU_DEFAULT_LONGPRESS_DURATION = 633;
export const CONTEXTMENU_DEFAULT_LONGPRESS_MOVE_TOLERANCE = 21;

/**
 * Props shared by `ContextmenuRoot` and `ContextmenuRootForSafariCompatibility`, with the
 * same defaults in both.
 */
export interface ContextmenuRootBaseProps {
	/**
	 * The contextmenu state. Each root defaults to its own new instance. Pass one to control
	 * or observe the menu externally.
	 */
	contextmenu?: ContextmenuState;
	/**
	 * The number of pixels to offset from the pointer X position when opened. Useful to
	 * ensure the first menu item is immediately under the pointer.
	 * @default CONTEXTMENU_DEFAULT_OPEN_OFFSET_X
	 */
	open_offset_x?: number;
	/**
	 * The number of pixels to offset from the pointer Y position when opened. Useful to
	 * ensure the first menu item is immediately under the pointer.
	 * @default CONTEXTMENU_DEFAULT_OPEN_OFFSET_Y
	 */
	open_offset_y?: number;
	/**
	 * Whether tapping once and then longpressing opens the system
	 * contextmenu in place of the Fuz one.
	 * @default true
	 */
	bypass_with_tap_then_longpress?: boolean;
	/**
	 * The number of milliseconds between taps to detect the gesture of
	 * `bypass_with_tap_then_longpress`. If it's too long, it'll detect more false positives
	 * and interrupt normal usage. If it's too short, some people will have difficulty
	 * performing the gesture.
	 * @default CONTEXTMENU_DEFAULT_BYPASS_WINDOW
	 */
	bypass_window?: number;
	/**
	 * The number of pixels the pointer can move between taps to detect the gesture of
	 * `bypass_with_tap_then_longpress`.
	 * @default CONTEXTMENU_DEFAULT_BYPASS_MOVE_TOLERANCE
	 */
	bypass_move_tolerance?: number;
	/**
	 * Whether to listen on a `<div>` wrapped around `children` instead of the window. Mount
	 * at most one root at a time without this.
	 * @default false
	 */
	scoped?: boolean;
	/**
	 * Snippet for rendering link entries, `ContextmenuLinkEntry` by default. `null` drops
	 * them, both the automatic ones for `<a>` elements and those registered as `link` params.
	 */
	link_entry?: Snippet<[ComponentProps<typeof ContextmenuLinkEntry>]> | null;
	/**
	 * Snippet for rendering text entries, those registered as `text` params, with
	 * `ContextmenuTextEntry` by default. `null` drops them.
	 */
	text_entry?: Snippet<[ComponentProps<typeof ContextmenuTextEntry>]> | null;
	/**
	 * Snippet for rendering the entries that copy text, `ContextmenuCopyEntry` by default. `null`
	 * drops them, both the automatic one for selected text and those registered as `copy` params.
	 */
	copy_entry?: Snippet<[ComponentProps<typeof ContextmenuCopyEntry>]> | null;
	/**
	 * Snippet for rendering separator entries, `ContextmenuSeparator` by default. `null`
	 * drops them.
	 */
	separator_entry?: Snippet<[ComponentProps<typeof ContextmenuSeparator>]> | null;
	/**
	 * The content the root provides the contextmenu to, and with `scoped` the area it listens
	 * over.
	 */
	children: Snippet;
}

/**
 * Whether a contextmenu can open from `target`: an HTML or SVG element that isn't an input,
 * a textarea, or in a `contenteditable`, pressed without Shift. The others get the system
 * contextmenu.
 */
export const contextmenu_is_valid_target = (
	target: EventTarget | null,
	shiftKey: boolean
): target is HTMLElement | SVGElement =>
	!shiftKey &&
	(target instanceof HTMLElement || target instanceof SVGElement) &&
	!is_editable(target) &&
	!inside_editable(target);

// TODO maybe bind these to the contextmenu instance instead of including the function wrapper
// TODO customize
export const contextmenu_create_keyboard_handlers = (
	contextmenu: ContextmenuState
): Map<string, () => void> =>
	new Map([
		// a submenu closes to its parent item
		[
			'Escape',
			() => (contextmenu.can_collapse ? contextmenu.collapse_selected() : contextmenu.close())
		],
		['Tab', () => contextmenu.close()],
		['ArrowLeft', () => contextmenu.collapse_selected()],
		['ArrowRight', () => contextmenu.expand_selected()],
		['ArrowDown', () => contextmenu.select_next()],
		['ArrowUp', () => contextmenu.select_previous()],
		['Home', () => contextmenu.select_first()],
		['End', () => contextmenu.select_last()],
		[' ', () => contextmenu.activate_selected()],
		['Enter', () => contextmenu.activate_selected()]
	]);

// what activates an item, and what opens the browser's contextmenu
const KEYS_WITHOUT_REPEAT: ReadonlySet<string> = new Set(['Enter', ' ', 'ContextMenu', 'F10']);

/**
 * Creates a `keydown` handler that swallows each key it has a handler for, except Tab, whose
 * default moves the focus on from where the handler left it. It swallows the repeats of a
 * held Enter, Space, ContextMenu, or F10, so holding the key that opened the menu doesn't act
 * on it. It leaves the keys typed into an editable element alone.
 */
export const contextmenu_create_keydown_handler =
	(keyboard_handlers: Map<string, () => void>): ((e: KeyboardEvent) => void) =>
	(e: KeyboardEvent): void => {
		if (is_editable(e.target)) return;
		if (e.repeat && KEYS_WITHOUT_REPEAT.has(e.key)) {
			swallow(e);
			return;
		}
		const handler = keyboard_handlers.get(e.key);
		if (!handler) return;
		if (e.key !== 'Tab') swallow(e);
		handler();
	};

/**
 * Constrains the menu's x coordinate to the layout, shifting left to fit the right edge. A
 * menu wider than the layout pins its left edge at `0`, so the start of each item stays
 * visible.
 */
export const contextmenu_calculate_constrained_x = (
	menu_x: number,
	menu_width: number,
	layout_width: number
): number => Math.max(0, menu_x + Math.min(0, layout_width - (menu_x + menu_width)));

/**
 * Constrains the menu's y coordinate to the layout, shifting up to fit the bottom edge. A
 * menu taller than the layout pins its top edge at `0`, so the first items stay visible.
 */
export const contextmenu_calculate_constrained_y = (
	menu_y: number,
	menu_height: number,
	layout_height: number
): number => Math.max(0, menu_y + Math.min(0, layout_height - (menu_y + menu_height)));

export interface ContextmenuSubmenuTranslateOptions {
	/** The submenu's untranslated viewport x, at the parent menu's left edge. */
	base_x: number;
	/** The submenu's untranslated viewport y. */
	base_y: number;
	width: number;
	height: number;
	parent_width: number;
	layout_width: number;
	layout_height: number;
}

/**
 * Calculates a submenu flyout's translation so it fits the layout. On the x axis it flies
 * out to the right of the parent menu, or else fully to the left of it. When neither fits,
 * it's pinned to the edge of the layout it overflows less. The y axis shifts up only as far
 * as needed to fit the bottom edge.
 */
export const contextmenu_calculate_submenu_translate = (
	options: ContextmenuSubmenuTranslateOptions
): { x: number; y: number } => {
	const { base_x, base_y, width, height, parent_width, layout_width, layout_height } = options;
	let x: number;
	const overflow_right = base_x + width + parent_width - layout_width;
	if (overflow_right <= 0) {
		x = parent_width;
	} else {
		const overflow_left = width - base_x;
		if (overflow_left <= 0) {
			x = -width;
		} else if (overflow_left > overflow_right) {
			x = parent_width - overflow_right;
		} else {
			x = overflow_left - width;
		}
	}
	const y = Math.min(0, layout_height - (base_y + height));
	return { x, y };
};

export interface ContextmenuOpenFromEventOptions extends ContextmenuOpenOptions {
	/** The number of pixels to offset from the pointer X position when opened. */
	open_offset_x?: number;
	/** The number of pixels to offset from the pointer Y position when opened. */
	open_offset_y?: number;
}

/**
 * Opens the contextmenu from a `contextmenu` event's target, unless the target is invalid
 * (`contextmenu_is_valid_target`) or inside the open menu element. Swallows the event when
 * the menu opens.
 *
 * @param menu_el - the open menu element, if any
 * @returns whether the contextmenu was opened
 */
export const contextmenu_open_from_event = (
	e: MouseEvent,
	contextmenu: ContextmenuState,
	menu_el: HTMLElement | undefined,
	options?: ContextmenuOpenFromEventOptions
): boolean => {
	const {
		open_offset_x = CONTEXTMENU_DEFAULT_OPEN_OFFSET_X,
		open_offset_y = CONTEXTMENU_DEFAULT_OPEN_OFFSET_Y
	} = options ?? EMPTY_OBJECT;
	const { target } = e;
	if (!contextmenu_is_valid_target(target, e.shiftKey)) return false;
	// don't open the contextmenu when clicking on the menu itself
	if (menu_el?.contains(target)) return false;
	if (
		!contextmenu_open(
			target,
			e.clientX + open_offset_x,
			e.clientY + open_offset_y,
			contextmenu,
			options
		)
	) {
		return false;
	}
	swallow(e);
	return true;
};

/**
 * Resolves a `contextmenu` event. It opens the menu from the event target when possible,
 * and arms `open_guard` against the gesture's residual events. Otherwise it lets the native
 * contextmenu show, and closes ours unless the press was on the menu itself.
 *
 * Call it after a root's own handling of the event, like a bypass.
 *
 * @param menu_el - the open menu element, if any
 * @returns whether the contextmenu was opened
 */
export const contextmenu_resolve_contextmenu_event = (
	e: MouseEvent,
	contextmenu: ContextmenuState,
	menu_el: HTMLElement | undefined,
	open_guard: ContextmenuOpenGuard,
	options?: ContextmenuOpenFromEventOptions
): boolean => {
	if (contextmenu_open_from_event(e, contextmenu, menu_el, options)) {
		// guard the menu from the residual events of the gesture that opened it
		open_guard.opened();
		return true;
	}
	// The right-click didn't (re)open the menu - a press on the menu itself, an invalid
	// target, shift bypass, or no entries - so the native contextmenu shows.
	if (contextmenu.opened && menu_el && !menu_el.contains(e.target as Node | null)) {
		// Close ours and let the native contextmenu show. Unmodified secondary-button
		// presses never close via the mousedown handler; this is where their gesture
		// resolves (shift+rightclick closes on the press).
		contextmenu.close();
	}
	return false;
};

/**
 * Creates a `mousedown` handler that closes the contextmenu on a press outside the menu
 * element.
 *
 * With an `open_guard`, a press outside that belongs to the gesture that opened the menu
 * doesn't close it, and one on the menu is kept from activating the entry under the
 * pointer. Secondary-button presses don't close it either, since their own `contextmenu`
 * event decides (`contextmenu_resolve_contextmenu_event`). Shift with the secondary button
 * is the exception, and closes the menu on the press.
 *
 * Listen on the window in the bubble phase, so a consumer can keep the menu open through a
 * press by swallowing the event, like in an `onmousedowncapture` on a button that
 * controls the menu.
 *
 * @param get_menu_el - returns the open menu element, if any
 */
// TODO consider `popover="auto"` instead of `"manual"` (see `contextmenu_popover_attachment`) -
// its light dismiss would replace this handler and fix Escape ordering over dialogs
// via close watchers, but it would break consumers that swallow `mousedown` to keep
// the menu open through presses on their own controls
export const contextmenu_create_mousedown_handler =
	(
		contextmenu: ContextmenuState,
		get_menu_el: () => HTMLElement | undefined,
		open_guard?: ContextmenuOpenGuard
	) =>
	(e: MouseEvent): void => {
		const menu_el = get_menu_el();
		if (!menu_el) return;
		if (menu_el.contains(e.target as Node | null)) {
			// a press on the menu belonging to the opening gesture must not click-activate
			open_guard?.mousedown_on_menu(e);
			return;
		}
		// A shift+rightclick is an explicit native-menu request that our handlers may
		// never see resolve - Firefox suppresses its `contextmenu` event entirely - so
		// close on the press itself, matching the unsuppressed outcome in other browsers.
		if (e.button === 2 && e.shiftKey) {
			contextmenu.close();
			return;
		}
		// Presses belonging to the opening gesture must not close the menu. This includes
		// all secondary-button presses - their own `contextmenu` event resolves the menu
		// (reopening it elsewhere, or closing it when there's nothing to open).
		if (open_guard?.press_belongs_to_open_gesture(e)) return;
		contextmenu.close();
	};

/**
 * The modal `<dialog>` that has to host a menu opened from `target`, or `null` when
 * `target` isn't in one. An open modal makes everything outside it inert, the top layer
 * included, so a menu left outside would paint above the dialog and take no input.
 */
export const contextmenu_resolve_popover_host = (
	target: HTMLElement | SVGElement | undefined
): HTMLDialogElement | null =>
	(target?.closest('dialog:modal') as HTMLDialogElement | null) ?? null;

/**
 * Creates an attachment that shows the contextmenu element as a popover, in the top layer,
 * so it paints above an open modal `<dialog>`. A menu opened from inside one moves into it
 * (`contextmenu_resolve_popover_host`), and closes when the dialog does, since its element
 * goes with the dialog.
 *
 * The element needs the `popover="manual"` attribute. With `"auto"`, the browser would also
 * close the menu itself, where `ContextmenuState` owns that.
 *
 * No-ops without the Popover API. There `--contextmenu_z_index` stacks the menu, and an
 * open modal dialog covers it and makes it inert.
 */
export const contextmenu_popover_attachment =
	(contextmenu: ContextmenuState): Attachment<HTMLElement> =>
	(el) => {
		if (!el.showPopover) return;
		const host = contextmenu_resolve_popover_host(contextmenu.target);
		// reparent before showing - moving a shown popover would hide it
		if (host) insert_in_layer(host, el);
		// guard the reactive re-run when the `contextmenu` prop changes identity -
		// `showPopover()` throws on an already-shown popover. Untracked, or state that a page's
		// `beforetoggle` listener reads would take the menu out and show it again
		if (!el.matches(':popover-open')) untrack(() => el.showPopover());
		if (!host) return;
		const off_close = on(host, 'close', () => contextmenu.close());
		return () => {
			off_close();
			// moved out of the block that rendered it, whose removal misses it
			el.remove();
		};
	};

/**
 * Keeps the residual events of the gesture that opened the menu from acting on it. The open
 * offsets put the first menu item under the pointer, where a leftover click would activate
 * it. An event is judged by the gesture it belongs to, with no time window to tune.
 *
 * Touch: when the menu opens during a touch, `touchend` swallows the release, so the
 * browser synthesizes no mouse events from it. It also blocks the next click on the menu,
 * in case the browser synthesizes one regardless. A new press unblocks it.
 *
 * Mouse: some touchpads register a primary press during the right-click that opened the
 * menu, and it can arrive long after the menu opens. `press_belongs_to_open_gesture`
 * recognizes it by the press's own `buttons` and `timeStamp`. A deliberate left click after
 * a right-click isn't blocked, however fast.
 *
 * The secondary button's pressed state isn't tracked across events. The native contextmenu can
 * swallow the secondary button's `mouseup` when it opens, which would leave a tracked flag stuck.
 */
export class ContextmenuOpenGuard {
	#touch_active = false;
	#opened_by_touch = false;
	#block_next_click = false;
	#last_secondary_up_time = -Infinity;
	#open_touch_end_time = -Infinity;

	/** Begins a new gesture on `touchstart`, clearing stale flags from the previous one. */
	touchstart(): void {
		this.#touch_active = true;
		this.#opened_by_touch = false;
		this.#block_next_click = false;
	}

	/**
	 * Arms the touch release guard for the gesture that just opened the menu.
	 * Call after a successful open.
	 */
	opened(): void {
		if (this.#touch_active) this.#opened_by_touch = true;
	}

	/**
	 * Records when the secondary button was released. Call from an always-on window `mouseup`
	 * capture listener.
	 */
	track_mouseup(e: MouseEvent): void {
		if (e.button === 2) {
			this.#last_secondary_up_time = e.timeStamp;
		}
	}

	/**
	 * Unblocks the next click, since a new press makes it: the mouse events synthesized from the
	 * touch that opened the menu come without a `pointerdown` of their own. Call from an always-on
	 * window `pointerdown` capture listener, ahead of `mousedown_on_menu`. A scoped root needs it
	 * for taps too, as its touch listeners don't hear the ones on the menu.
	 */
	track_pointerdown(): void {
		this.#block_next_click = false;
	}

	/**
	 * Whether a press belongs to the gesture that opened the menu, and isn't a deliberate
	 * response to it:
	 *
	 * - a secondary-button press, which its own `contextmenu` event resolves
	 * - a press during a touch, or from no later than the end of the touch that opened the menu, as
	 *   its synthesized mouse events are
	 * - a press made while the secondary button was down, by its own `buttons`, or from
	 *   before the release that `track_mouseup` recorded
	 */
	press_belongs_to_open_gesture(e: MouseEvent): boolean {
		if (e.button === 2) return true;
		if (this.#touch_active || e.timeStamp <= this.#open_touch_end_time) return true;
		return (e.buttons & 2) !== 0 || e.timeStamp <= this.#last_secondary_up_time;
	}

	/**
	 * Handles a `mousedown` on the menu element. When a primary-button press belongs to the
	 * opening gesture, its `click` is blocked from activating an entry. Non-primary presses never
	 * arm the blocker: they produce no `click`, so it would linger and eat the next
	 * deliberate one.
	 */
	mousedown_on_menu(e: MouseEvent): void {
		if (e.button === 0 && this.press_belongs_to_open_gesture(e)) {
			this.#block_next_click = true;
		}
	}

	/**
	 * Handles `touchend`. When the release belongs to the gesture that opened the menu,
	 * swallows it, blocks the next click on the menu, and returns `true`.
	 */
	touchend(e: TouchEvent): boolean {
		this.#touch_active = e.touches.length > 0;
		if (!this.#opened_by_touch) return false;
		// not of every touch, as a tap's own mouse events can have the time of its `touchend`
		this.#open_touch_end_time = e.timeStamp;
		this.#opened_by_touch = false;
		swallow(e);
		this.#block_next_click = true;
		return true;
	}

	/**
	 * Clears the touch state and any armed click blocker. Call on `touchcancel`. The time of
	 * the last secondary release stays, since it records what the hardware did.
	 */
	reset(): void {
		this.#touch_active = false;
		this.#opened_by_touch = false;
		this.#block_next_click = false;
	}

	/**
	 * Consumes an armed click blocker, returning `true` if the click should be swallowed.
	 * Call from the menu element's `click` capture handler.
	 */
	consume_blocked_click(): boolean {
		if (!this.#block_next_click) return false;
		this.#block_next_click = false;
		return true;
	}
}

/**
 * Tracks the tap-then-longpress gesture that bypasses the Fuz contextmenu, letting users
 * reach the system contextmenu by tapping once and then longpressing within a time
 * window.
 */
export class ContextmenuBypassTracker {
	#first_tap_time: number | null = null;
	#touch_x = 0;
	#touch_y = 0;
	#timeout: NodeJS.Timeout | null = null;

	/**
	 * Set when a tap-then-longpress is detected,
	 * telling the next `contextmenu` event handler to let the system contextmenu through.
	 */
	bypassed = false;

	/**
	 * Records a single-touch `touchstart` at the given coordinates.
	 * Detects a tap-then-longpress when the previous tap happened within `bypass_window`
	 * milliseconds and moved less than `bypass_move_tolerance` pixels,
	 * setting `bypassed` and returning `true`.
	 * Otherwise records the tap for future detection and returns `false`.
	 */
	track(x: number, y: number, bypass_window: number, bypass_move_tolerance: number): boolean {
		if (
			this.#first_tap_time !== null &&
			performance.now() - this.#first_tap_time < bypass_window &&
			Math.hypot(x - this.#touch_x, y - this.#touch_y) < bypass_move_tolerance
		) {
			this.bypassed = true;
			this.#clear_tap_tracking();
			return true;
		}
		this.#first_tap_time = performance.now();
		this.#touch_x = x;
		this.#touch_y = y;
		// clear stale tap tracking after the detection window expires
		if (this.#timeout !== null) clearTimeout(this.#timeout);
		this.#timeout = setTimeout(() => {
			this.reset();
		}, bypass_window);
		return false;
	}

	/**
	 * Consumes a pending bypass, returning `true` and resetting all state if `bypassed` was set,
	 * otherwise returning `false` with no effect so tap tracking is preserved.
	 */
	consume(): boolean {
		if (!this.bypassed) return false;
		this.reset();
		return true;
	}

	/** Clears all tracking state, including any pending bypass. */
	reset(): void {
		this.bypassed = false;
		this.#clear_tap_tracking();
	}

	#clear_tap_tracking(): void {
		this.#first_tap_time = null;
		if (this.#timeout !== null) {
			clearTimeout(this.#timeout);
			this.#timeout = null;
		}
	}
}
