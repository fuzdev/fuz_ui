import { onDestroy, untrack, type Snippet } from 'svelte';
import type { Result } from '@fuzdev/fuz_util/result.ts';
import { is_editable } from '@fuzdev/fuz_util/dom.ts';
import { is_promise } from '@fuzdev/fuz_util/async.ts';
import { DEV } from 'esm-env';
import type { SvelteHTMLElements } from 'svelte/elements';
import { EMPTY_OBJECT } from '@fuzdev/fuz_util/object.ts';
import type { Attachment } from 'svelte/attachments';

import { Dimensions } from './dimensions.svelte.ts';
import { create_context } from './context_helpers.ts';
import { url_to_root_relative } from './library_helpers.ts';
import type { SvgData } from './svg.ts';
import { focus_is_in_or_lost, get_focused_element, set_surface_origin } from './top_layer.ts';

/**
 * Focuses `el` and leaves the text selected on the page as it is. WebKit clears it when the focus
 * goes to an element outside it.
 */
const focus_keeping_selection = (el: Element & HTMLOrSVGElement): void => {
	const selection = window.getSelection();
	const range =
		selection && !selection.isCollapsed
			? ([
					selection.anchorNode!,
					selection.anchorOffset,
					selection.focusNode!,
					selection.focusOffset
				] as const)
			: null;
	// untracked, or state that a page's `focusin` listener reads would rerun the attachments below
	untrack(() => el.focus({ preventScroll: true }));
	// only one that was cleared, as focusing an input moves the selection into it
	if (range && !selection!.rangeCount) selection!.setBaseAndExtent(...range);
};

export const contextmenu_context = create_context<() => ContextmenuState>();

const contextmenu_submenu_context = create_context<ContextmenuSubmenuState>();

export const contextmenu_dimensions_context = create_context(() => new Dimensions());

export type ContextmenuParams =
	| Snippet
	// TODO maybe this should be generic?
	| { snippet: 'link'; props: { href: string; icon?: SvgData | string; disabled?: boolean } }
	| {
			snippet: 'text';
			props: {
				label: string;
				icon?: SvgData | string;
				disabled?: boolean;
				run: ContextmenuRun;
			};
	  }
	/** Copies `text`, as `contextmenu_open` adds for selected text. */
	| { snippet: 'copy'; props: { text: string } }
	| { snippet: 'separator'; props: SvelteHTMLElements['li'] };

/**
 * What a `ContextmenuRun` returns or resolves to. Nothing, or `ok: true`, closes the menu,
 * unless `close` is `false`. `ok: false`, like a throw or a rejection, keeps it open and
 * shows the `message` on the entry.
 */
export type ContextmenuActivateResult =
	void | undefined | Result<{ close?: boolean }, { message?: string }>;

export type ContextmenuItemState = ContextmenuSubmenuState | ContextmenuEntryState;

export class ContextmenuEntryState {
	readonly is_menu = false; // TODO rename to `type`?
	readonly menu: ContextmenuSubmenuState | ContextmenuRootMenuState;

	readonly run: () => ContextmenuRun;
	readonly disabled: () => boolean;

	selected: boolean = $state.raw(false);
	pending: boolean = $state.raw(false);
	/** Whether the last activation failed. */
	failed: boolean = $state.raw(false);
	/** The last failure's own message, or `null` when it carried none or an empty one. */
	error_message: string | null = $state.raw(null);
	promise: Promise<ContextmenuActivateResult> | null = $state.raw(null);

	constructor(
		menu: ContextmenuSubmenuState | ContextmenuRootMenuState,
		run: () => ContextmenuRun,
		disabled: () => boolean = () => false
	) {
		this.menu = menu;
		this.run = run;
		this.disabled = disabled;
	}
}

/**
 * A menu's items, published as a new immutable array on every change.
 *
 * The source of truth is a plain non-reactive array, because items register and unregister
 * from component lifecycles that can interleave within a single batch. An effect teardown
 * can observe stale signal values mid-batch, so read-copy-write against the reactive array
 * could lose a registration, as when the menu is reopened while it's open.
 */
export class ContextmenuItemList {
	#items_source: Array<ContextmenuItemState> = [];
	#items: ReadonlyArray<ContextmenuItemState> = $state.raw([]);

	get items(): ReadonlyArray<ContextmenuItemState> {
		return this.#items;
	}

	add_item(item: ContextmenuItemState): void {
		this.#items_source.push(item);
		this.#items = [...this.#items_source];
	}

	/**
	 * No-ops when `item` is absent. Safe to call from an effect teardown, since it reads only
	 * the non-reactive source array.
	 */
	remove_item(item: ContextmenuItemState): void {
		const index = this.#items_source.indexOf(item);
		if (index === -1) return;
		this.#items_source.splice(index, 1);
		this.#items = [...this.#items_source];
	}
}

export class ContextmenuSubmenuState extends ContextmenuItemList {
	readonly is_menu = true;
	readonly menu: ContextmenuSubmenuState | ContextmenuRootMenuState;
	readonly depth: number;
	/** Whether the submenu can't be opened. One that's already open stays open. */
	readonly disabled: () => boolean;

	selected: boolean = $state.raw(false);
	/**
	 * Whether the submenu shows its items while it's `selected`. Selecting it expands it unless
	 * it's `disabled`, and `ContextmenuState.collapse_selected` collapses it.
	 */
	expanded: boolean = $state.raw(false);

	constructor(
		menu: ContextmenuSubmenuState | ContextmenuRootMenuState,
		depth: number,
		disabled: () => boolean = () => false
	) {
		super();
		this.menu = menu;
		this.depth = depth;
		this.disabled = disabled;
	}
}

export class ContextmenuRootMenuState extends ContextmenuItemList {
	readonly is_menu = true;
	readonly menu = null;
	readonly depth = 1;
}

export type ContextmenuRun = () => ContextmenuActivateResult | Promise<ContextmenuActivateResult>;

const to_error_message = (value: unknown): string | undefined => {
	const message = (value as { message?: unknown } | null | undefined)?.message;
	return typeof message === 'string' ? message : undefined;
};

export interface ContextmenuStateOptions {
	layout?: Dimensions; // TODO consider making this a prop on `ContextmenuRoot`, and being assigned here
}

/**
 * The state of one contextmenu: whether and where it's open, its entries, and the
 * selection. A root creates its own unless you pass one to control or observe the menu.
 */
export class ContextmenuState {
	layout: Dimensions; // TODO $state?
	/**
	 * Whether the constructor got a `layout`, which its owner then keeps sized. Otherwise the
	 * menu syncs `layout` to the viewport.
	 */
	readonly has_custom_layout: boolean;

	// State for external consumers.
	opened: boolean = $state.raw(false);
	x: number = $state.raw(0);
	y: number = $state.raw(0);
	params: ReadonlyArray<ContextmenuParams> = $state.raw([]);
	/** The last failed run's message, until an entry runs again or the menu opens or closes. */
	error: string | undefined = $state.raw();

	/**
	 * The element the menu was opened from, `undefined` while closed. When it's inside a
	 * modal `<dialog>`, the menu moves into that dialog (see
	 * `contextmenu_resolve_popover_host`). Not reactive: read it in event handlers and
	 * attachments, not in templates.
	 */
	target: HTMLElement | SVGElement | undefined = undefined;

	#menu_el: HTMLElement | null = null;
	/** What had the focus when the menu took it. */
	#opener: (Element & HTMLOrSVGElement) | null = null;
	readonly #item_els: WeakMap<ContextmenuItemState, HTMLElement> = new WeakMap();

	// These arrays use immutable updates (reassignment, not mutation) - readers can depend
	// on snapshot identity, and `ContextmenuItemList` documents the publication contract.
	readonly root_menu: ContextmenuRootMenuState = new ContextmenuRootMenuState();
	selections: ReadonlyArray<ContextmenuItemState> = $state.raw([]);

	readonly can_collapse: boolean = $derived(this.selections.length > 1);

	readonly can_expand: boolean = $derived.by(() => {
		const selected = this.selections.at(-1);
		return !!selected?.is_menu && selected.items.length > 0 && !selected.disabled();
	});

	/**
	 * Whether the menu of the selected item, or the root menu when nothing is selected, has
	 * more than one item for `select_next` and `select_previous` to move between.
	 */
	readonly can_select_sibling: boolean = $derived.by(() => {
		const menu = this.selections.at(-1)?.menu ?? this.root_menu;
		return menu.items.length > 1;
	});

	readonly can_activate: boolean = $derived.by(() => {
		const selected = this.selections.at(-1);
		if (!selected) return false;
		// the selected item can unregister out from under the selection
		// (e.g. its component unmounted) - its action must not run
		if (!selected.menu.items.includes(selected)) return false;
		return !selected.disabled() && (!selected.is_menu || selected.items.length > 0);
	});

	constructor(options: ContextmenuStateOptions = EMPTY_OBJECT) {
		const { layout } = options;

		this.has_custom_layout = !!layout;
		this.layout = layout ?? new Dimensions();
	}

	open(
		params: Array<ContextmenuParams>,
		x: number,
		y: number,
		target?: HTMLElement | SVGElement
	): void {
		this.#clear_selections();
		this.opened = true;
		this.error = undefined;
		this.x = x;
		this.y = y;
		this.params = params;
		this.target = target;
	}

	/** Closes the menu. Focus inside it returns to the element that had it when the menu opened. */
	close(): void {
		if (!this.opened) return;
		this.#return_focus();
		this.reset_items(this.root_menu.items);
		this.#clear_selections();
		this.opened = false;
		this.error = undefined;
		this.target = undefined;
	}

	/**
	 * Attachment for the menu's element, which takes the focus while the menu is open. It goes
	 * after the one that shows the element, since a hidden element can't take the focus.
	 *
	 * @internal
	 */
	focus_menu: Attachment<HTMLElement> = (el) => {
		this.#menu_el = el;
		this.#opener = get_focused_element();
		set_surface_origin(el, this.target ?? this.#opener);
		focus_keeping_selection(el);
		return () => {
			// for a menu that goes without `close`, as when it's reopened or its root unmounts
			this.#return_focus();
			this.#menu_el = null;
			this.#opener = null;
		};
	};

	/**
	 * Creates an attachment for an item's element, which takes the focus as the item becomes the
	 * last of the `selections`. A custom entry component needs it for the keyboard's selection to
	 * reach a screen reader. The element must be focusable, as with `tabindex="-1"`.
	 */
	focus_item(item: ContextmenuItemState): Attachment<HTMLElement> {
		return (el) => {
			this.#item_els.set(item, el);
			// `selected` first, so a selection reruns this for the items it changes and not for all
			if (!item.selected || this.selections.at(-1) !== item) return;
			if (this.#menu_el && focus_is_in_or_lost(this.#menu_el)) focus_keeping_selection(el);
		};
	}

	/** Leaves the focus alone when something outside the menu has taken it. */
	#return_focus(): void {
		if (!this.#menu_el || !focus_is_in_or_lost(this.#menu_el)) return;
		if (this.#opener) focus_keeping_selection(this.#opener);
	}

	/**
	 * Takes the focus back after a run that left the menu open, unless the run moved it, or it was
	 * async and the opener is editable, where someone may be typing by now.
	 */
	#retake_focus(item: ContextmenuEntryState): void {
		if (!this.opened || !this.#menu_el) return;
		if (get_focused_element() === this.#opener) {
			if (item.pending && is_editable(this.#opener)) return;
		} else if (!focus_is_in_or_lost(this.#menu_el)) {
			return;
		}
		const el = this.#item_els.get(this.selections.at(-1) ?? item) ?? this.#menu_el;
		focus_keeping_selection(el);
	}

	/**
	 * Deselects every selected item and empties `selections`. Items can outlive a selection,
	 * as when the menu is reopened while open, so emptying the array alone would leave ghost
	 * highlights.
	 */
	#clear_selections(): void {
		if (!this.selections.length) return;
		for (const s of this.selections) s.selected = false;
		this.selections = [];
	}

	reset_items(items: ReadonlyArray<ContextmenuItemState>): void {
		for (const item of items) {
			if (item.is_menu) {
				this.reset_items(item.items);
			} else {
				item.promise = null;
				item.pending = false;
				item.failed = false;
				item.error_message = null;
			}
		}
	}

	/**
	 * Sets the error state for a failed activation. The message stays data, so the entry
	 * words it in the reader's language.
	 */
	#handle_error(item: ContextmenuEntryState, message: string | undefined): void {
		item.failed = true;
		item.error_message = message || null;
		this.error = message;
		this.#retake_focus(item);
	}

	/** Applies an activation result, returning `false` when it failed. */
	#handle_result(item: ContextmenuEntryState, result: ContextmenuActivateResult): boolean {
		if (typeof result?.ok === 'boolean') {
			if (result.ok) {
				if (result.close === false) {
					this.#retake_focus(item);
				} else {
					this.close();
				}
			} else {
				this.#handle_error(item, to_error_message(result));
				return false;
			}
		} else {
			// void or undefined - default behavior is to close
			this.close();
		}
		return true;
	}

	/**
	 * Activates `item`: expands a submenu, or runs an entry. The focus returns to the element that
	 * had it before the menu opened, and then the entry runs. A menu that stays open takes it
	 * back once the run settles, unless the run moved it, or the run was async and that element is
	 * editable.
	 *
	 * @returns for an async run, a promise of its result that never rejects. It resolves to
	 * `undefined` when the run rejects, or when the entry runs again or the menu closes or
	 * reopens first. Otherwise `false` when the item was disabled or the entry failed (a throw or
	 * `{ok: false}`), else `true`
	 */
	activate(item: ContextmenuItemState): boolean | Promise<ContextmenuActivateResult> {
		if (item.disabled()) return false;
		if (item.is_menu) {
			// select before expanding - `expand_selected` operates on the selection
			// tail, and callers aren't required to have selected (hovered) `item` first
			this.select(item);
			this.expand_selected();
			return true;
		}
		// clears the last run's failure, and drops the run if it's still pending
		this.reset_items([item]);
		this.error = undefined;
		// each opening has its own `params`, so a reopened menu isn't the one this runs in
		const { params } = this;
		let returned;
		this.#return_focus();
		try {
			returned = item.run()();
		} catch (error) {
			// keep the menu open so the entry displays the error, matching the async failure path
			if (params === this.params) this.#handle_error(item, to_error_message(error));
			return false;
		}
		if (is_promise(returned)) {
			item.pending = true;
			const is_stale = (): boolean => promise !== item.promise || params !== this.params;
			const promise = (item.promise = returned
				.then(
					(result) => {
						if (is_stale()) return;
						this.#handle_result(item, result);
						return result;
					},
					(err) => {
						if (is_stale()) return;
						this.#handle_error(item, to_error_message(err));
					}
				)
				.finally(() => {
					if (promise !== item.promise) return;
					item.pending = false;
					item.promise = null;
				}));
			return item.promise; // async path
		}
		// synchronous path
		if (params !== this.params) return returned?.ok !== false;
		return this.#handle_result(item, returned);
	}

	/**
	 * Activates the selected item, or if none is selected, selects the first. Returns `false`
	 * without activating when the selected item has unregistered out from under the
	 * selection, as when its component unmounted.
	 */
	activate_selected(): void | boolean | Promise<ContextmenuActivateResult> {
		const selected = this.selections.at(-1);
		if (selected) {
			if (!selected.menu.items.includes(selected)) return false;
			return this.activate(selected);
		}
		this.select_first();
	}

	// Instead of diffing, this does the simple thing and
	// deselects everything and then re-creates the list of selections.
	// Could be improved but it's fine because we're using mutation and the N is very small,
	// and it allows us to have a single code path for the various selection methods.
	/**
	 * Selects `item` and its ancestor menus, expanding each of them, and deselects everything else.
	 * A disabled submenu is selected without expanding.
	 */
	select(item: ContextmenuItemState): void {
		let menu = item.is_menu && !item.disabled() ? item : item.menu;
		while (menu.menu) {
			menu.expanded = true;
			menu = menu.menu;
		}
		if (this.selections.at(-1) === item) return;
		for (const s of this.selections) s.selected = false;
		const new_selections: Array<ContextmenuItemState> = [];
		let i: ContextmenuItemState | ContextmenuRootMenuState = item;
		do {
			i.selected = true;
			new_selections.unshift(i);
		} while ((i = i.menu) && i.menu);
		this.selections = new_selections;
	}

	/**
	 * Collapses the submenu that holds the selected item, and selects the submenu's own item in
	 * its place. No-ops when the selected item is in the root menu.
	 */
	collapse_selected(): void {
		if (!this.can_collapse) return;
		const deselected = this.selections.at(-1)!;
		deselected.selected = false;
		this.selections = this.selections.slice(0, -1);
		const parent = this.selections.at(-1)!;
		if (parent.is_menu) parent.expanded = false;
	}

	expand_selected(): void {
		if (!this.can_expand) return;
		const parent = this.selections.at(-1);
		if (!parent?.is_menu || !parent.items.length) return;
		const selected = parent.items[0]!;
		parent.expanded = true;
		selected.selected = true;
		this.selections = [...this.selections, selected];
	}

	select_next(): void {
		if (!this.selections.length) {
			this.select_first();
			return;
		}
		const item = this.selections.at(-1)!;
		const index = item.menu.items.indexOf(item);
		if (index === -1) {
			// the selected item unregistered out from under the selection - restart
			this.select_first();
			return;
		}
		this.select(item.menu.items[index === item.menu.items.length - 1 ? 0 : index + 1]!);
	}

	select_previous(): void {
		if (!this.selections.length) {
			this.select_last();
			return;
		}
		const item = this.selections.at(-1)!;
		const index = item.menu.items.indexOf(item);
		if (index === -1) {
			// the selected item unregistered out from under the selection - restart
			this.select_last();
			return;
		}
		this.select(item.menu.items[index === 0 ? item.menu.items.length - 1 : index - 1]!);
	}

	select_first(): void {
		const menu = this.selections.at(-1)?.menu ?? this.root_menu;
		if (!menu.items.length) return;
		this.select(menu.items[0]!);
	}

	select_last(): void {
		const { items } = this.selections.at(-1)?.menu ?? this.root_menu;
		if (!items.length) return;
		this.select(items.at(-1)!);
	}

	/**
	 * Registers an entry in the enclosing menu until the component is destroyed. Call it
	 * during component init, as a custom entry component does, which also attaches `focus_item`.
	 */
	add_entry(
		run: () => ContextmenuRun,
		disabled: () => boolean = () => false
	): ContextmenuEntryState {
		const menu = contextmenu_submenu_context.get_maybe() ?? this.root_menu;
		const entry = new ContextmenuEntryState(menu, run, disabled);
		menu.add_item(entry);
		onDestroy(() => {
			menu.remove_item(entry);
		});
		return entry;
	}

	/**
	 * Registers a submenu in the enclosing menu until the component is destroyed, and makes
	 * it the enclosing menu of the components inside. Call it during component init.
	 */
	add_submenu(disabled: () => boolean = () => false): ContextmenuSubmenuState {
		const menu = contextmenu_submenu_context.get_maybe() ?? this.root_menu;
		const submenu = new ContextmenuSubmenuState(menu, menu.depth + 1, disabled);
		menu.add_item(submenu);
		contextmenu_submenu_context.set(submenu);
		onDestroy(() => {
			menu.remove_item(submenu);
		});
		return submenu;
	}
}

// The dataset attribute is only a crawl marker for `contextmenu_query_params` -
// the params themselves live in `contextmenu_params_by_element`, keyed by element.
// The dataset key must not have capital letters or dashes or it'll differ between JS and DOM:
// https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/dataset
const CONTEXTMENU_DATASET_KEY = 'contextmenu';
const CONTEXTMENU_DOM_QUERY = `a[href],[data-${CONTEXTMENU_DATASET_KEY}]`;
const contextmenu_params_by_element: WeakMap<
	Element,
	ContextmenuParams | Array<ContextmenuParams>
> = new WeakMap();

/**
 * Creates an attachment that registers `params` as entries for a contextmenu opened on the
 * element or inside it. `null` or `undefined` registers none.
 */
export const contextmenu_attachment =
	(
		params: ContextmenuParams | Array<ContextmenuParams> | null | undefined
	): Attachment<HTMLElement | SVGElement> =>
	(el): undefined | (() => void) => {
		if (params == null) return;

		el.dataset[CONTEXTMENU_DATASET_KEY] = '';
		contextmenu_params_by_element.set(el, params);

		return () => {
			contextmenu_params_by_element.delete(el);
			delete el.dataset[CONTEXTMENU_DATASET_KEY]; // eslint-disable-line @typescript-eslint/no-dynamic-delete
		};
	};

/** In milliseconds. */
const CONTEXTMENU_OPEN_VIBRATE_DURATION = 17;

/** What `contextmenu_open` includes, each `true` unless set. */
export interface ContextmenuOpenOptions {
	link_enabled?: boolean;
	text_enabled?: boolean;
	/** Both the registered `copy` params and the automatic one for selected text. */
	copy_enabled?: boolean;
	separator_enabled?: boolean;
	vibrate?: boolean;
}

/**
 * Opens the contextmenu with the entries registered on `target` and its ancestors,
 * innermost first (see `contextmenu_attachment`). Each `<a>` with an `href` among them adds a
 * link entry, and when there are any entries, selected text adds one that copies it.
 *
 * @param target - the leaf element from which to open the contextmenu
 * @param x - the viewport X coordinate, like a mouse event's `clientX`
 * @param y - the viewport Y coordinate, like a mouse event's `clientY`
 * @returns whether the menu opened, `false` when there are no entries
 */
export const contextmenu_open = (
	target: HTMLElement | SVGElement,
	x: number,
	y: number,
	contextmenu: ContextmenuState,
	options?: ContextmenuOpenOptions
): boolean => {
	const {
		link_enabled = true,
		text_enabled = true,
		copy_enabled = true,
		separator_enabled = true,
		vibrate = true
	} = options ?? EMPTY_OBJECT;

	const params = contextmenu_query_params(target)?.filter(
		(p) =>
			typeof p === 'function' ||
			((p.snippet !== 'link' || link_enabled) &&
				(p.snippet !== 'text' || text_enabled) &&
				(p.snippet !== 'copy' || copy_enabled) &&
				(p.snippet !== 'separator' || separator_enabled))
	);

	// No-op if empty
	if (!params?.length) return false;

	// after the filter, so the copy entry never opens a menu alone
	const text = copy_enabled && window.getSelection()?.toString();
	if (text) {
		params.unshift({ snippet: 'copy', props: { text } });
	}

	contextmenu.open(params, x, y, target);

	// `navigator.vibrate()` works with `ContextmenuRoot` but gets blocked by some browsers
	// when used with `ContextmenuRootForSafariCompatibility` because its longpress
	// workaround triggers from a timeout rather than a direct user interaction.

	if (vibrate && navigator.vibrate) {
		navigator.vibrate(CONTEXTMENU_OPEN_VIBRATE_DURATION);
	}

	return true;
};

/** The full url of a link, which an `<a>` in an svg has only as it was written. */
const to_link_url = (el: HTMLAnchorElement | SVGAElement): string => {
	if (el instanceof HTMLAnchorElement) return el.href;
	const href = el.getAttribute('href') ?? '';
	return href && URL.canParse(href, el.baseURI) ? new URL(href, el.baseURI).href : href;
};

const contextmenu_query_params = (
	target: HTMLElement | SVGElement
): null | Array<ContextmenuParams> => {
	let params: null | Array<ContextmenuParams> = null;
	// crawl DOM for contextmenu entries
	let el: HTMLElement | SVGElement | null | undefined = target;
	while ((el = el?.closest(CONTEXTMENU_DOM_QUERY))) {
		// Params may be missing when the element matched as a bare `<a>`, or when a
		// stale marker was left behind - treat the element as having no registered entries.
		const registered = contextmenu_params_by_element.get(el);
		if (registered !== undefined) {
			// preserve bubbling order
			if (Array.isArray(registered)) {
				(params ??= []).push(...registered);
			} else {
				(params ??= []).push(registered);
			}
		}
		// lowercase in an svg
		if (el.tagName.toLowerCase() === 'a' && el.hasAttribute('href')) {
			// the full url, but we want the slash-prefixed/absolute/root-relative version
			const href = to_link_url(el as HTMLAnchorElement | SVGAElement);
			(params ??= []).push({ snippet: 'link', props: { href: url_to_root_relative(href) } });
		}
		el = el.parentElement;
	}
	return params;
};

// Global registry of non-scoped contextmenu roots (only used in DEV)
const non_scoped_roots: Set<symbol> = new Set();

/**
 * Logs an error in development when more than one root without `scoped` is mounted. Call it
 * during component init, since it creates an effect.
 */
export const contextmenu_check_global_root = (get_scoped: () => boolean): void => {
	if (!DEV) return;
	$effect(() => {
		const id = Symbol('contextmenu_root');

		if (!get_scoped()) {
			// Register as global (non-scoped)
			non_scoped_roots.add(id);

			if (non_scoped_roots.size > 1) {
				// eslint-disable-next-line no-console
				console.error(
					`Detected multiple non-scoped contextmenu roots (${non_scoped_roots.size} mounted). ` +
						'Only one global contextmenu root should be active at a time. ' +
						'Are you missing a `scoped` attribute?'
				);
			}
		}

		// Cleanup: unregister when scoped changes or component unmounts
		return () => {
			non_scoped_roots.delete(id);
		};
	});
};
