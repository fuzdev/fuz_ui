<!--
@component

An app's content with a navigation sidebar beside it, or over it on narrow viewports. It
provides `sidebar_state_context`, so descendants can read and toggle the sidebar. It needs the
SvelteKit runtime, because it closes the overlay from `afterNavigate`.

The `narrow_query` of the `SidebarState` splits two modes. In wide mode the sidebar sits beside
the content. In narrow mode it starts closed, and opens as an overlay over a scrim. Navigation,
a hash change, Escape, a click on the scrim, and widening out of narrow mode close the overlay.

The sidebar is a plain `<div>`, so render its landmark in the `sidebar` snippet, like a
`<nav aria-label>`.

While the overlay is open the content is `inert`, and the sidebar is a modal dialog named by
`sidebar_label`. Focus moves to the sidebar's first control. Closing with Escape, the scrim, or
`keyboard_shortcut` returns it to what had it before, or else to the first element whose
`aria-controls` lists the sidebar's id (see `SidebarStateOptions`). Nothing traps focus: Tab can
reach the built-in toggle and anything rendered outside the shell. Assistive tech can hide what's
outside a modal dialog, that toggle included, so render a close control in the sidebar if its
screen reader users need more than Escape and navigation.

Escape does nothing while a `:modal` is open, or when an earlier listener stopped or prevented
it. The shell never prevents its default, so one Escape closes both the overlay and an open
`popover="auto"`. To close only the popover, call `hidePopover()` and prevent the default in a
listener that runs first, such as one on `document`.

The styles are in the cascade layers `fuz_ui.app_shell_base` and `fuz_ui.app_shell_narrow`, so
an unlayered rule overrides them whatever its specificity. The one exception is the content's
`padding-left`, which a class selector overrides. To layer your overrides, load
`@layer fuz_ui, overrides;` before the shell.

The narrow layer is a `<style media>` in the document's head, so the server render paints the
right mode before hydration. Its rules match every `.app-shell` on the page, so shells mounted
at the same time must share a `narrow_query`. A CSP must allow that style, with its hash or with
`'unsafe-inline'` in `style-src-elem`.

The class hooks are `.app-shell`, `.app-shell-content`, `.app-shell-sidebar`,
`.app-shell-scrim`, `.app-shell-toggle`, and `.app-shell-toggle-glyph`. The root also has the
state classes `.wide-open` and `.narrow-open`. They don't say which mode is in effect:
`.wide-open` stays set in narrow mode, so a rule for one mode needs the media query too.

@cssprop --sidebar_width - width of the sidebar, `180px` by default, capped at `85vw` in narrow mode
@cssprop --sidebar_offset - left padding of the content, `--sidebar_width` while the wide sidebar is open and `0px` otherwise. Set on `.app-shell-content`, it applies in both modes, open or closed.
@cssprop --sidebar_top - distance of the sidebar from the viewport's top in wide mode, `0px` by default
@cssprop --sidebar_left - distance of the sidebar from the viewport's left in wide mode, `0px` by default. The content's offset and the built-in toggle don't follow it.
@cssprop --sidebar_bg - background of the sidebar, `--shade_05` by default
@cssprop --sidebar_z_index - `z-index` of the sidebar and the scrim, `200` by default. The built-in toggle is one above.
@cssprop --sidebar_scrim_bg - background of the scrim, `--darken_40` by default
-->
<script lang="ts">
	import { flushSync, untrack, type Snippet } from 'svelte';
	import type { SvelteHTMLElements } from 'svelte/elements';
	import { on } from 'svelte/events';
	import { afterNavigate } from '$app/navigation';
	import { is_editable, is_key_composing, swallow } from '@fuzdev/fuz_util/dom.ts';

	import { SidebarState, sidebar_state_context } from './sidebar_state.svelte.ts';
	import { fuz_ui_texts_context } from './fuz_ui_texts.ts';
	import { tooltip } from './tooltip_state.svelte.ts';

	// what can take focus from the keyboard, narrowed further by `tabIndex`
	const FOCUSABLE_SELECTOR =
		'a[href], area[href], button, input, select, textarea, iframe, summary, [tabindex], [contenteditable]';

	const {
		children,
		sidebar,
		sidebar_width,
		sidebar_label: sidebar_label_prop,
		sidebar_state: sidebar_state_prop,
		keyboard_shortcut = false,
		show_toggle = true,
		class: class_prop,
		...rest
	}: SvelteHTMLElements['div'] & {
		children: Snippet;
		sidebar: Snippet;
		/**
		 * The sidebar's width as a CSS length, set inline as `--sidebar_width`. Leave it out to
		 * set that variable from a rule on `.app-shell`, for example one in a media query.
		 */
		sidebar_width?: string;
		/**
		 * The accessible name of the built-in toggle, and of the sidebar while it's the
		 * narrow-mode overlay. Defaults to the texts' `sidebar`.
		 */
		sidebar_label?: string;
		/**
		 * A `SidebarState` that configures the shell, and that code outside it can read and
		 * toggle. The shell creates its own by default.
		 */
		sidebar_state?: SidebarState;
		/**
		 * A single key that toggles the sidebar, like `'b'`, or `false` for none. It's ignored
		 * with Ctrl, Meta, or Alt held, in an editable element, and while a modal is open.
		 * @default false
		 */
		keyboard_shortcut?: string | false;
		/**
		 * Whether to render the built-in toggle button, while the sidebar is enabled.
		 * @default true
		 */
		show_toggle?: boolean;
	} = $props();

	const uid = $props.id();

	let fallback_sidebar_state: SidebarState | undefined;
	const get_sidebar_state = sidebar_state_context.set(
		() => sidebar_state_prop ?? (fallback_sidebar_state ??= new SidebarState())
	);
	const sidebar_state = $derived(get_sidebar_state());

	const sidebar_id = $derived(sidebar_state.id ?? `${uid}-sidebar`);

	// viewport-free, so the server and hydration renders agree
	const wide_open = $derived(sidebar_state.enabled && sidebar_state.show_wide);
	const narrow_open = $derived(sidebar_state.enabled && sidebar_state.show_narrow);
	// viewport-dependent, only for `inert` and input handling (always `false` in SSR)
	const overlay_open = $derived(sidebar_state.narrow && narrow_open);

	const get_texts = fuz_ui_texts_context.get();
	const texts = $derived(get_texts());
	const sidebar_label = $derived(sidebar_label_prop ?? texts.sidebar());

	const button_title = $derived(
		(sidebar_state.show ? texts.hide_sidebar() : texts.show_sidebar()) +
			(keyboard_shortcut ? ` [${keyboard_shortcut}]` : '')
	);

	let sidebar_el: HTMLElement | undefined = $state();
	let opener: HTMLElement | null = null;

	afterNavigate(() => sidebar_state.close_narrow());

	// widening out of narrow mode closes the overlay; the wide preference is untouched
	$effect(() => {
		if (!sidebar_state.narrow) sidebar_state.close_narrow();
	});

	const on_escape = (e: KeyboardEvent): void => {
		if (e.key !== 'Escape' || e.defaultPrevented || is_key_composing(e) || !overlay_open) return;
		// an open modal dialog owns Escape; not preventing the default leaves the
		// browser's close requests (dialog `cancel`, `popover="auto"`) intact
		if (document.querySelector(':modal')) return;
		close_overlay();
	};

	/**
	 * Closes the overlay, returning focus when it was inside the sidebar or had fallen to the
	 * body. The content drops its focus as it goes `inert`.
	 */
	const close_overlay = (): void => {
		const active = document.activeElement;
		const should_return_focus =
			!active || active === document.body || !!sidebar_el?.contains(active);
		// flush so the content is no longer `inert` when focus returns into it
		flushSync(() => sidebar_state.close_narrow());
		if (should_return_focus) return_focus();
	};

	/** Returns whether `el` took focus, which a disabled, hidden, or inert element refuses. */
	const try_focus = (el: HTMLElement): boolean => {
		// untracked, or state that a page's `focusin` listener reads would rerun the effect below
		untrack(() => el.focus());
		return document.activeElement === el;
	};

	/**
	 * Focuses the opener if it's still there and takes focus, else the first toggle that does.
	 * Some browsers don't focus a clicked button, so the opener can be `null`.
	 */
	const return_focus = (): void => {
		if (opener?.isConnected && try_focus(opener)) return;
		for (const toggle of document.querySelectorAll<HTMLElement>('[aria-controls]')) {
			// `aria-controls` is an id list
			const ids = toggle.getAttribute('aria-controls')!.split(/\s+/);
			if (ids.includes(sidebar_id) && try_focus(toggle)) return;
		}
	};

	/**
	 * Focuses the first control in the sidebar that takes focus, else the sidebar itself, which
	 * has `tabindex="-1"` while it's the overlay. `tabIndex` screens out what only script can
	 * focus.
	 */
	const focus_sidebar = (): void => {
		if (!sidebar_el) return;
		for (const el of sidebar_el.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)) {
			if (el.tabIndex >= 0 && try_focus(el)) return;
		}
		try_focus(sidebar_el);
	};

	// while the overlay is open, remember what had focus (to return it on
	// close), move focus into the sidebar — the content just went inert, which
	// drops its focus — and listen for Escape, registered now, not at mount, so
	// window listeners mounted earlier (a contextmenu's, say) see Escape first
	// and can swallow it
	$effect(() => {
		if (!overlay_open) return;
		const active = document.activeElement;
		// never an element in the sidebar, which hides again on close
		opener =
			active instanceof HTMLElement && active !== document.body && !sidebar_el?.contains(active)
				? active
				: null;
		focus_sidebar();
		return on(window, 'keydown', on_escape);
	});
</script>

<svelte:head>
	{#if sidebar_state.narrow_query !== null}
		<style media={sidebar_state.narrow_query}>
			@layer fuz_ui.app_shell_base, fuz_ui.app_shell_narrow;
			@layer fuz_ui.app_shell_narrow {
				.app-shell > .app-shell-content {
					--sidebar_offset: 0px;
				}
				.app-shell > .app-shell-sidebar {
					visibility: hidden;
					top: 0;
					left: 0;
					height: 100%;
					translate: -100% 0;
					width: min(var(--sidebar_width), 85vw);
				}
				.app-shell.narrow-open > .app-shell-sidebar {
					visibility: visible;
					translate: none;
				}
				.app-shell.narrow-open > .app-shell-scrim {
					display: block;
				}
				.app-shell > .app-shell-toggle .app-shell-toggle-glyph {
					scale: -1 1;
				}
				.app-shell.narrow-open > .app-shell-toggle .app-shell-toggle-glyph {
					scale: none;
				}
				@media (prefers-reduced-motion: no-preference) {
					.app-shell > .app-shell-sidebar {
						transition:
							translate 150ms ease-out,
							visibility 0s 150ms;
					}
					.app-shell.narrow-open > .app-shell-sidebar {
						transition:
							translate 150ms ease-out,
							visibility 0s;
					}
				}
			}
		</style>
	{/if}
</svelte:head>

<!-- a hash change closes without returning focus: the fragment's target takes it -->
<svelte:window
	onhashchange={() => sidebar_state.close_narrow()}
	onkeydowncapture={(e) => {
		if (
			keyboard_shortcut &&
			sidebar_state.enabled &&
			e.key === keyboard_shortcut &&
			!e.ctrlKey &&
			!e.metaKey &&
			!e.altKey &&
			!is_editable(e.target) &&
			// a modal owns the keyboard, even one opened from the overlay
			!document.querySelector(':modal')
		) {
			swallow(e);
			// a held key toggles once
			if (e.repeat) return;
			// closing the overlay returns focus like Escape; the rest just toggles
			if (overlay_open) {
				close_overlay();
			} else {
				sidebar_state.toggle();
			}
		}
	}}
/>

<div
	{...rest}
	class={['app-shell', { 'wide-open': wide_open, 'narrow-open': narrow_open }, class_prop]}
	style:--sidebar_width={sidebar_width}
>
	<div class="app-shell-content" inert={overlay_open}>
		{@render children()}
	</div>
	<!-- pointer-only dismissal; Escape is the keyboard path -->
	<div class="app-shell-scrim" aria-hidden="true" onclick={close_overlay}></div>
	{#if show_toggle && sidebar_state.enabled}
		<button
			type="button"
			class="app-shell-toggle fixed bottom:0 left:0 icon_button plain border-radius:0 border_top_right_radius_sm"
			aria-label={sidebar_label}
			aria-keyshortcuts={keyboard_shortcut || undefined}
			aria-expanded={sidebar_state.show}
			aria-controls={sidebar_id}
			{...tooltip(() => button_title)}
			onclick={() => sidebar_state.toggle()}
		>
			<span class="app-shell-toggle-glyph" aria-hidden="true">←</span>
		</button>
	{/if}
	<!-- open, the overlay is a modal dialog whose `tabindex="-1"` makes it focus's
		fallback target; the wide sidebar stays a plain element, so a click on its
		background doesn't take focus. The a11y rule can't see the value is only
		ever -1. -->
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div
		class="app-shell-sidebar"
		id={sidebar_id}
		role={overlay_open ? 'dialog' : undefined}
		aria-modal={overlay_open ? 'true' : undefined}
		aria-label={overlay_open ? sidebar_label : undefined}
		tabindex={overlay_open ? -1 : undefined}
		bind:this={sidebar_el}
	>
		{@render sidebar()}
	</div>
</div>

<style>
	/*
	 * The shell's rules sit in `fuz_ui.app_shell_base`. The narrow overrides live
	 * in the `media` style in `svelte:head`, in `fuz_ui.app_shell_narrow`, which
	 * this order statement puts after the base layer — so they win regardless of
	 * specificity (these selectors carry the scope hash) or of which sheet loads
	 * first. The head style opens with the same statement; repeating it here pins
	 * the order whichever sheet the browser meets first.
	 */
	@layer fuz_ui.app_shell_base, fuz_ui.app_shell_narrow;

	/*
	 * Never put a property the fuz_css reset sets (`padding`, `margin`, `border`,
	 * `box-sizing`, and their longhands) in a layer: the reset sits in fuz_css's
	 * `fuz.base` layer, and layer order follows first declaration, so if the
	 * reset's sheet were declared after the shell's it would beat these layers
	 * whatever their specificity. Route such a value through a custom property the layers set, read
	 * by an unlayered rule. The content offset is the one case: the layers set
	 * `--sidebar_offset`, and this rule reads it. It's unscoped at (0,0,1) — above
	 * the reset's (0,0,0), below any class selector — so a consumer rule on
	 * `.app-shell-content` overrides it without matching specificity.
	 */
	:global(div:where(.app-shell > .app-shell-content)) {
		padding-left: var(--sidebar_offset, 0px);
	}

	@layer fuz_ui.app_shell_base {
		.app-shell {
			--sidebar_width: 180px;
		}
		.app-shell-content {
			--sidebar_offset: 0px;
			display: flex;
			flex-direction: column;
			/* the small viewport, so the floor alone never makes a mobile page
			   scroll with the toolbar shown, nor relayouts as the toolbar moves */
			min-height: 100svh;
		}
		.app-shell.wide-open > .app-shell-content {
			--sidebar_offset: var(--sidebar_width);
		}

		.app-shell-sidebar {
			position: fixed;
			top: var(--sidebar_top, 0px);
			left: var(--sidebar_left, 0px);
			width: var(--sidebar_width);
			height: calc(100% - var(--sidebar_top, 0px));
			overflow: auto;
			overscroll-behavior: contain;
			scrollbar-width: thin;
			background: var(--sidebar_bg, var(--shade_05));
			z-index: var(--sidebar_z_index, 200);
			visibility: hidden;
		}
		.app-shell.wide-open > .app-shell-sidebar {
			visibility: visible;
		}

		.app-shell-scrim {
			display: none;
			position: fixed;
			inset: 0;
			z-index: var(--sidebar_z_index, 200);
			background: var(--sidebar_scrim_bg, var(--darken_40));
		}

		/*
		 * The glyph rules go through the root's own toggle so an outer shell's
		 * state never reaches a nested shell's glyph.
		 */
		.app-shell > :global(.app-shell-toggle) {
			z-index: calc(var(--sidebar_z_index, 200) + 1);
		}
		.app-shell > :global(.app-shell-toggle) :global(.app-shell-toggle-glyph) {
			display: inline-block;
			scale: -1 1;
		}
		.app-shell.wide-open > :global(.app-shell-toggle) :global(.app-shell-toggle-glyph) {
			scale: none;
		}

		/* a modal in the sidebar is in the top layer but inherits its visibility */
		.app-shell-sidebar :global(:modal) {
			visibility: visible;
		}
	}
</style>
