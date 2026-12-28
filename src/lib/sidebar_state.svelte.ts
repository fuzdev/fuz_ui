import { DEV } from 'esm-env';
import { MediaQuery } from 'svelte/reactivity';
import { create_context } from './context_helpers.ts';

/** The default `narrow_query` of a `SidebarState`. */
export const SIDEBAR_NARROW_QUERY_DEFAULT = '(max-width: 800px)';

/** The Svelte context with a getter for the `SidebarState` of the `AppShell` around a component. */
export const sidebar_state_context = create_context<() => SidebarState>();

export interface SidebarStateOptions {
	/**
	 * Whether the sidebar is enabled, read reactively. While it returns `false`, `AppShell` hides
	 * the sidebar and its toggle, and `show` is `false`.
	 * @default () => true
	 */
	enabled?: () => boolean;
	/**
	 * The media query for narrow mode, where the sidebar overlays the content and starts
	 * closed, or `null` for no narrow mode. It must have its parentheses, as in
	 * `'(max-width: 900px)'`.
	 * @default SIDEBAR_NARROW_QUERY_DEFAULT
	 */
	narrow_query?: string | null;
	/**
	 * The sidebar element's `id`. Set it for a toggle outside `AppShell`, and give the toggle
	 * `aria-controls` with it. Closing the overlay with Escape, the scrim, or
	 * `keyboard_shortcut` then finds the toggle to return the focus to, which matters because
	 * some browsers don't focus a clicked button. `AppShell` generates an `id` by default.
	 *
	 * Shells mounted at the same time with one state render the same `id`.
	 */
	id?: string;
}

/**
 * The visibility of an `AppShell` sidebar in its two modes. Pass one as the shell's
 * `sidebar_state` to configure it. Otherwise the shell creates its own.
 *
 * `show_wide` and `show_narrow` don't depend on the viewport, so the server and the client
 * render the same classes, and CSS picks which one is in effect. `narrow` and `show` read the
 * viewport. Use them for input handling and ARIA, never for markup that must match the server
 * render.
 */
export class SidebarState {
	/** The media query for narrow mode, or `null` when narrow mode is disabled. */
	readonly narrow_query: string | null;

	/** The sidebar element's `id`, or `null` when `AppShell` generates one. */
	readonly id: string | null;

	/**
	 * Whether the sidebar shows beside the content in wide mode. `show` and `toggle` don't
	 * change it in narrow mode.
	 */
	show_wide: boolean = $state.raw(true);

	/** Whether the narrow-mode overlay is open. */
	show_narrow: boolean = $state.raw(false);

	#get_enabled: (() => boolean) | undefined;
	#narrow_media: MediaQuery | null;

	/**
	 * @throws Error in DEV when `narrow_query` has no parentheses. `MediaQuery` would add them to a
	 * bare `max-width: 900px`, and the `media` attribute of `AppShell`'s style wouldn't.
	 */
	constructor(options?: SidebarStateOptions) {
		this.#get_enabled = options?.enabled;
		const narrow_query =
			options?.narrow_query === undefined ? SIDEBAR_NARROW_QUERY_DEFAULT : options.narrow_query;
		if (DEV && narrow_query !== null && !narrow_query.includes('(')) {
			throw new Error(
				`SidebarState narrow_query must include parentheses, got '${narrow_query}' — try '(${narrow_query})'`
			);
		}
		this.narrow_query = narrow_query;
		this.id = options?.id ?? null;
		this.#narrow_media = narrow_query === null ? null : new MediaQuery(narrow_query, false);
	}

	get enabled(): boolean {
		return this.#get_enabled?.() ?? true;
	}

	/**
	 * Whether the viewport matches `narrow_query`. Always `false` during SSR and when
	 * `narrow_query` is `null`.
	 */
	get narrow(): boolean {
		return this.#narrow_media?.current ?? false;
	}

	/**
	 * Whether the sidebar shows in the current mode: `show_narrow` in narrow mode, `show_wide`
	 * in wide mode, and `false` while disabled. Setting it writes the current mode's field.
	 */
	get show(): boolean {
		if (!this.enabled) return false;
		return this.narrow ? this.show_narrow : this.show_wide;
	}

	set show(value: boolean) {
		if (this.narrow) {
			this.show_narrow = value;
		} else {
			this.show_wide = value;
		}
	}

	/** Flips `show`, for the current mode only. Does nothing while disabled. */
	toggle(): void {
		if (!this.enabled) return;
		this.show = !this.show;
	}

	/** Closes the narrow-mode overlay, leaving `show_wide` as it is. */
	close_narrow(): void {
		this.show_narrow = false;
	}
}
