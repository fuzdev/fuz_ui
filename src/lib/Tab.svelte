<!--
@component

A tab in a `Tabs` bar: a link to a route, selected while its page or, unless `exact`, a page
beneath it is current. On its own page it also has `aria-current="page"`.

Other attributes go on the link, such as a `title`, or the props of `tooltip`.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import type { SvelteHTMLElements } from 'svelte/elements';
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
		 * Whether the text is italic, for a tab that opening something else replaces.
		 * @default false
		 */
		preview?: boolean;
		/**
		 * Called by the tab's close button, which shows only with this. Removing the tab is the
		 * caller's, and so is where the focus goes, since the button takes it along.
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

	/**
	 * Scrolls the bar to the tab when it becomes selected. Only the bar moves, where
	 * `scrollIntoView` would also scroll the page.
	 */
	const scroll_into_bar: Attachment<HTMLElement> = (el) => {
		if (!selected) return;
		// not the parent, which is Svelte's wrapper when a CSS variable is passed to `Tab`
		const bar = el.closest<HTMLElement>('.tabs');
		if (!bar || el.offsetParent !== bar) return;
		const style = getComputedStyle(bar);
		const left = el.offsetLeft - (parseFloat(style.scrollPaddingLeft) || 0);
		const right = el.offsetLeft + el.offsetWidth + (parseFloat(style.scrollPaddingRight) || 0);
		if (left < bar.scrollLeft) {
			bar.scrollLeft = left;
		} else if (right > bar.scrollLeft + bar.clientWidth) {
			bar.scrollLeft = right - bar.clientWidth;
		}
	};
</script>

<span class={['tab', { selected, preview }]} {@attach scroll_into_bar}>
	<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
	<a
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
	>
		{@render children()}
	</a>
	{#if onclose}
		<button
			type="button"
			class="tab-close plain"
			{...tooltip(close_label ?? texts.close(), { label: true })}
			onclick={() => onclose()}
		>
			<Svg data={icon_close} size="var(--icon_size_xs)" aria-hidden="true" />
		</button>
	{/if}
</span>

<style>
	.tab {
		display: inline-flex;
		flex-shrink: 0;
		border-bottom: var(--border_width_2) solid transparent;
	}

	.tab:hover {
		background-color: var(--ink_10);
	}

	.tab.selected {
		border-bottom-color: var(--tabs_underline_color, var(--accent_50));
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

	/* forced colors paint a transparent border like any other, so every tab would look selected.
		`Highlight` marks selection, as on fuz_css's selected buttons */
	@media (forced-colors: active) {
		.tab {
			border-bottom-color: Canvas;
		}

		.tab.selected {
			border-bottom-color: Highlight;
		}
	}
</style>
