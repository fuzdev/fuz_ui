<!--
@component

A tab in a `Tabs` bar: a link to a route, selected while its page or, unless `exact`, a page
beneath it is current. On its own page it also has `aria-current="page"`.

A name too long for the tab is cut short, and a tooltip shows the whole of it on hover and on
keyboard focus.

Other attributes go on the link, such as a `title`, or the props of `tooltip`. Either one takes the
place of the name's tooltip, and so does any ARIA name or description.
-->
<script lang="ts" module>
	/**
	 * Scrolls a tab's bar to it, clear of the fades. Only the bar moves, where `scrollIntoView`
	 * would also scroll the page.
	 */
	const scroll_bar_to_tab = (tab: HTMLElement): void => {
		// not the parent, which can be Svelte's wrapper for a CSS variable passed to `Tab`
		const bar = tab.closest<HTMLElement>('.tabs');
		if (!bar || tab.offsetParent !== bar) return;
		const style = getComputedStyle(bar);
		const left = tab.offsetLeft - (parseFloat(style.scrollPaddingLeft) || 0);
		const right = tab.offsetLeft + tab.offsetWidth + (parseFloat(style.scrollPaddingRight) || 0);
		if (left < bar.scrollLeft) {
			bar.scrollLeft = left;
		} else if (right > bar.scrollLeft + bar.clientWidth) {
			bar.scrollLeft = right - bar.clientWidth;
		}
	};
</script>

<script lang="ts">
	import { flushSync, tick, type Snippet } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import type { SvelteHTMLElements } from 'svelte/elements';
	import { on } from 'svelte/events';
	import { page } from '$app/state';
	import type { OmitStrict } from '@fuzdev/fuz_util/types.ts';

	import { fuz_ui_texts_context } from './fuz_ui_texts.ts';
	import { icon_close } from './icons.ts';
	import { href_contains_current_page, href_is_current_page } from './page_helpers.ts';
	import Svg from './Svg.svelte';
	import { tooltip } from './tooltip_state.svelte.ts';

	const {
		href,
		exact = false,
		selected: selected_prop,
		preview = false,
		onclose,
		close_label,
		onmousedown,
		ondblclick,
		children,
		...rest
	}: OmitStrict<SvelteHTMLElements['a'], 'href' | 'children' | 'aria-current'> & {
		/** The link's `href`, already resolved (e.g. with `resolve` from `$app/paths`). */
		href: string;
		/**
		 * Whether only the page itself selects the tab, not pages beneath it. A tab at the root
		 * of its section contains the other tabs' pages, so it wants `exact`.
		 * @default false
		 */
		exact?: boolean;
		/**
		 * Overrides the derived selection. `false` also drops `aria-current`, for tabs that share
		 * a path and differ in the query.
		 */
		selected?: boolean;
		/**
		 * Whether the text is italic, for a preview tab: one that's replaced when something else
		 * opens.
		 * @default false
		 */
		preview?: boolean;
		/**
		 * Called by the tab's close button, which shows only with this. Removing the tab is the
		 * caller's, now, later, or not at all.
		 *
		 * The focus the button had goes to the next tab, or the one before, unless something else
		 * has it by then. Closing the only tab leaves it nowhere. A SvelteKit navigation takes it
		 * away again, so to navigate as well, call `goto` with `reset: false`, which also keeps the
		 * page's scroll, or await `goto` and then remove the tab.
		 */
		onclose?: () => void;
		/**
		 * The close button's accessible name and tooltip. Name the tab in it ("close notes"), or
		 * the buttons of a bar all sound the same. Defaults to the texts' `close`.
		 */
		close_label?: string;
		children: Snippet;
	} = $props();

	const get_texts = fuz_ui_texts_context.get();
	const texts = $derived(get_texts());

	const current = $derived(href_is_current_page(href, page.url));
	const selected = $derived(
		selected_prop ?? (exact ? current : href_contains_current_page(href, page.url))
	);

	/** Scrolls the bar to the tab when it becomes selected. */
	const scroll_when_selected: Attachment<HTMLElement> = (tab) => {
		if (selected) scroll_bar_to_tab(tab);
	};

	// The bar's tabs as the close button was pressed with the focus on it, in the order they're
	// tried for the focus once the button goes: this one, those after it, then those before it,
	// nearest first.
	let focus_order: Array<HTMLElement> | undefined;

	const close = (button: HTMLElement): void => {
		const tabs = [...(button.closest('.tabs')?.querySelectorAll<HTMLElement>('.tab') ?? [])];
		const index = tabs.findIndex((tab) => tab.contains(button));
		// Safari doesn't focus a clicked button, and then there's no focus to keep
		focus_order = button.matches(':focus')
			? [...tabs.slice(index), ...tabs.slice(0, index).reverse()]
			: undefined;
		onclose?.();
	};

	/** Moves the focus to a tab that remains when the button goes after a press. */
	const keep_focus: Attachment = () => () => {
		if (!focus_order) return;
		const tabs = focus_order;
		// once the whole update is in, since the dialog that confirmed the close may go with it
		void tick().then(() => {
			const { activeElement } = document;
			if (activeElement && activeElement !== document.body) return;
			const tab = tabs.find((t) => t.isConnected);
			if (!tab) return;
			// a delayed close must not pull the page back to the bar
			tab.querySelector<HTMLElement>('.tab-link')?.focus({ preventScroll: true });
			scroll_bar_to_tab(tab);
		});
	};

	// the link's text while it's cut short, else empty, which gives no tooltip
	let cut_name = $state.raw('');
	// without the description, since the link's own text already names it
	const { 'aria-description': _, ...name_tooltip } = tooltip(() => cut_name);

	/** Sets `cut_name` on the events that show the tooltip, before the tooltip's own listeners. */
	const track_cut_name: Attachment<HTMLElement> = (link) => {
		const update = (): void => {
			const described = link.matches(
				'[title], [aria-label], [aria-labelledby], [aria-description], [aria-describedby]'
			);
			cut_name = !described && link.scrollWidth > link.clientWidth ? link.textContent.trim() : '';
			flushSync();
		};
		const cleanups = [
			on(link, 'pointerenter', update, { capture: true }),
			on(link, 'focusin', update, { capture: true })
		];
		return () => {
			for (const cleanup of cleanups) cleanup();
		};
	};
</script>

<span class={['tab', { selected, preview }]} {@attach scroll_when_selected}>
	<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
	<a
		{...name_tooltip}
		{...rest}
		{href}
		class={['tab-link', rest.class]}
		aria-current={current && selected ? 'page' : undefined}
		onmousedown={(e) => {
			onmousedown?.(e);
			// the second press of a double click would select a word
			if (ondblclick && e.detail > 1) e.preventDefault();
		}}
		{ondblclick}
		{@attach track_cut_name}
	>
		{@render children()}
	</a>
	{#if onclose}
		<button
			type="button"
			class="tab-close plain"
			{...tooltip(close_label ?? texts.close(), { label: true })}
			onclick={(e) => close(e.currentTarget)}
			{@attach keep_focus}
		>
			<Svg data={icon_close} size="var(--icon_size_xs)" aria-hidden="true" />
		</button>
	{/if}
</span>

<style>
	.tab {
		display: inline-flex;
		flex-shrink: 0;
		/* the underline's room, and not a transparent border, which forced colors paint */
		padding-bottom: var(--border_width_2);
	}

	.tab:hover {
		background-color: var(--ink_10);
	}

	.tab.selected {
		padding-bottom: 0;
		border-bottom: var(--border_width_2) solid var(--tabs_underline_color, var(--accent_50));
	}

	.tab-link {
		display: block;
		/* centers the text when the bar is taller, where the link fills the tab's height */
		align-content: center;
		max-width: var(--distance_xs);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		padding: var(--tabs_link_padding, var(--space_xs) var(--space_md));
		color: inherit;
		/* the surrounding weight, selected or not, so selecting a tab doesn't move the others */
		font-weight: inherit;
		text-decoration: none;
	}

	/* inside, since the bar's scroll box clips a ring drawn around them */
	.tab-link,
	.tab-close {
		outline-offset: calc(-1 * var(--outline_width_focus));
	}

	.selected .tab-link {
		cursor: default;
	}

	.preview .tab-link {
		font-style: italic;
	}

	/* the tab's full height and wide enough to press, without making the bar any taller */
	.tab-close {
		--button_min_height: 0;
		min-width: var(--space_xl3);
		padding: 0;
	}

	/* `Highlight` marks selection in forced colors, as on fuz_css's selected buttons. Thicker too,
		since the line under the bar takes the text's color and can be close to it */
	@media (forced-colors: active) {
		.tab {
			padding-bottom: var(--border_width_4);
		}

		.tab.selected {
			padding-bottom: 0;
			border-bottom: var(--border_width_4) solid Highlight;
		}
	}
</style>
