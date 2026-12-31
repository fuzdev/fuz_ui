<!--
@component

The default contextmenu root, which opens the menu on the browser's `contextmenu` event.

iOS Safari doesn't fire that event (https://bugs.webkit.org/show_bug.cgi?id=213953). Where the
menu has to work there, use `ContextmenuRootForSafariCompatibility`, which detects the longpress
itself. It's more complex, and some browsers block its haptic feedback.
-->
<script lang="ts">
	import {
		contextmenu_context,
		ContextmenuState,
		contextmenu_check_global_root
	} from './contextmenu_state.svelte.ts';
	import ContextmenuMenu, {
		link_entry_default,
		text_entry_default,
		copy_entry_default,
		separator_entry_default
	} from './ContextmenuMenu.svelte';
	import {
		CONTEXTMENU_DEFAULT_OPEN_OFFSET_X,
		CONTEXTMENU_DEFAULT_OPEN_OFFSET_Y,
		CONTEXTMENU_DEFAULT_BYPASS_WINDOW,
		CONTEXTMENU_DEFAULT_BYPASS_MOVE_TOLERANCE,
		contextmenu_is_valid_target,
		contextmenu_resolve_contextmenu_event,
		ContextmenuBypassTracker,
		ContextmenuOpenGuard,
		type ContextmenuRootBaseProps
	} from './contextmenu_helpers.ts';

	const {
		contextmenu = new ContextmenuState(),
		open_offset_x = CONTEXTMENU_DEFAULT_OPEN_OFFSET_X,
		open_offset_y = CONTEXTMENU_DEFAULT_OPEN_OFFSET_Y,
		bypass_with_tap_then_longpress = true,
		bypass_window = CONTEXTMENU_DEFAULT_BYPASS_WINDOW,
		bypass_move_tolerance = CONTEXTMENU_DEFAULT_BYPASS_MOVE_TOLERANCE,
		scoped = false,
		link_entry = link_entry_default,
		text_entry = text_entry_default,
		copy_entry = copy_entry_default,
		separator_entry = separator_entry_default,
		children
	}: ContextmenuRootBaseProps = $props();

	contextmenu_context.set(() => contextmenu);

	contextmenu_check_global_root(() => scoped); // DEV-only internally, eliminated from production bundles

	// The menu element while opened, bound from `ContextmenuMenu.svelte`.
	let el: HTMLElement | undefined = $state.raw();

	const bypass_tracker = new ContextmenuBypassTracker();
	const open_guard = new ContextmenuOpenGuard();

	const open_options = $derived({
		open_offset_x,
		open_offset_y,
		link_enabled: link_entry !== null,
		text_enabled: text_entry !== null,
		copy_enabled: copy_entry !== null,
		separator_enabled: separator_entry !== null
	});

	const on_window_contextmenu = (e: MouseEvent) => {
		// let the system contextmenu through after a tap-then-longpress bypass gesture
		if (bypass_tracker.consume()) return;
		contextmenu_resolve_contextmenu_event(e, contextmenu, el, open_guard, open_options);
	};

	/**
	 * Begins a gesture for `open_guard`, and tracks a tap-then-longpress, which
	 * `on_window_contextmenu` then lets through to the system contextmenu. It only observes,
	 * so it never prevents the default.
	 */
	const touchstart = (e: TouchEvent): void => {
		open_guard.touchstart();

		if (!bypass_with_tap_then_longpress) return;

		const { touches, target } = e;
		if (
			contextmenu.opened ||
			touches.length !== 1 ||
			!contextmenu_is_valid_target(target, e.shiftKey)
		) {
			bypass_tracker.reset();
			return;
		}

		const { clientX, clientY } = touches[0]!;
		bypass_tracker.track(clientX, clientY, bypass_window, bypass_move_tolerance);
	};

	/** Swallows the release of a gesture that opened the menu, and clears a pending bypass. */
	const touchend = (e: TouchEvent): void => {
		open_guard.touchend(e);
		// Clear a pending bypass when the user lifts before the native contextmenu fires -
		// no native menu appeared, so the bypass must not linger to eat a future right-click.
		// Tap tracking is otherwise preserved for tap-then-longpress detection.
		bypass_tracker.consume();
	};

	const touchcancel = (): void => {
		open_guard.reset();
		bypass_tracker.reset();
	};
</script>

<svelte:window
	oncontextmenu={scoped ? undefined : on_window_contextmenu}
	ontouchstartcapture={scoped ? undefined : touchstart}
	ontouchendcapture={scoped ? undefined : touchend}
	ontouchcancelcapture={scoped ? undefined : touchcancel}
/>

{#if scoped}
	<!-- A transparent (`display: contents`) event-delegation wrapper. `role="group"` rather
	than a landmark role - it satisfies the a11y lint without requiring an accessible name. -->
	<div
		class="contextmenu-root"
		role="group"
		oncontextmenu={on_window_contextmenu}
		ontouchstartcapture={touchstart}
		ontouchendcapture={touchend}
		ontouchcancelcapture={touchcancel}
	>
		{@render children()}
	</div>
{:else}
	{@render children()}
{/if}

<ContextmenuMenu
	bind:el
	{contextmenu}
	{open_guard}
	{link_entry}
	{text_entry}
	{copy_entry}
	{separator_entry}
/>

<style>
	.contextmenu-root {
		display: contents;
	}
</style>
