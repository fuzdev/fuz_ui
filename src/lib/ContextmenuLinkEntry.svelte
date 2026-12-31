<!--
@component

A contextmenu entry that follows a link. Its default text is the `href`, without the `https://` or
`http://`, and without the host when that's the current one.
-->
<script lang="ts">
	import { strip_start } from '@fuzdev/fuz_util/string.ts';
	import { swallow } from '@fuzdev/fuz_util/dom.ts';
	import type { Snippet } from 'svelte';
	import { page } from '$app/state';

	import { contextmenu_context } from './contextmenu_state.svelte.ts';
	import { icon_external_link, icon_link } from './icons.ts';
	import { href_is_current_page } from './page_helpers.ts';
	import type { SvgData } from './svg.ts';
	import Svg from './Svg.svelte';
	import ContextmenuIcon from './ContextmenuIcon.svelte';

	const {
		href,
		icon,
		children,
		disabled: disabled_prop = false,
		external_rel = 'noreferrer' // TODO smarter defaults
	}: {
		href: string;
		icon?: SvgData | string | Snippet;
		children?: Snippet; // TODO @many rethink this API
		disabled?: boolean;
		/** The `rel` of a link to another origin. Others get none. */
		external_rel?: string;
	} = $props();

	const get_contextmenu = contextmenu_context.get(
		'`ContextmenuLinkEntry` requires `contextmenu_context`, which `ContextmenuRoot` sets'
	);
	const contextmenu = $derived(get_contextmenu());

	let anchor_el: HTMLAnchorElement | undefined = $state.raw();

	// Register with state management for keyboard navigation
	// When activated via keyboard, programmatically click the anchor to trigger navigation
	// add_entry registers on the current instance at init — not reactive to contextmenu getter changes
	const entry = get_contextmenu().add_entry(
		() => () => {
			if (anchor_el) anchor_el.click();
		},
		() => disabled_prop
	);

	// keyboard selection, like `ContextmenuEntry` - distinct from `current_page` below
	const { selected } = $derived(entry);
	const disabled = $derived(entry.disabled());

	// TODO move or upstream?
	const print_url = (url: string, host: string = location.host): string => {
		const formatted = strip_start(strip_start(url, 'https://'), 'http://');
		return formatted.startsWith(host + '/') ? strip_start(formatted, host) : formatted;
	};

	const text = $derived(print_url(href));

	/** Whether `href` leads to another origin, `false` for a scheme without one like `mailto:`. */
	const is_external = (href: string): boolean => {
		if (!URL.canParse(href, location.href)) return false;
		const { origin } = new URL(href, location.href);
		return origin !== 'null' && origin !== location.origin;
	};

	const external = $derived(is_external(href));
	const rel = $derived(external ? external_rel : undefined);

	const current_page = $derived(href_is_current_page(href, page.url));
</script>

<li role="none">
	<!-- `deselectable` is a hack to recover `cursor: pointer` when selected: these links always
	     navigate, but `.menuitem.selected` forces `cursor: default`. The real fix is a `.menuitem`
	     semantics cleanup (selected-as-active vs selected-as-highlight) - TODO @many -->
	<!-- TODO -next-line doesnt work? -->
	<!-- eslint-disable svelte/no-navigation-without-resolve -->
	<a
		bind:this={anchor_el}
		class={['menuitem plain', { selected, disabled, deselectable: !disabled }]}
		role="menuitem"
		aria-disabled={disabled}
		aria-current={current_page ? 'page' : undefined}
		tabindex="-1"
		{@attach contextmenu.focus_item(entry)}
		href={disabled ? undefined : href}
		{rel}
		onclick={disabled ? undefined : () => contextmenu.close()}
		oncontextmenu={(e) => {
			// Stop propagation so another root's handler doesn't open its own menu for this `<a>`.
			// The default stays, so the native contextmenu shows.
			e.stopPropagation();
		}}
		onmouseenter={disabled
			? undefined
			: (e) => {
					swallow(e);
					contextmenu.select(entry);
				}}
	>
		<div class="menuitem_content">
			<div class="menuitem_icon" aria-hidden="true">
				{#if icon}
					<ContextmenuIcon {icon} />
				{:else}
					<Svg data={external ? icon_external_link : icon_link} />
				{/if}
			</div>
			<div class="menuitem_title">
				<span class="text">
					{#if children}{@render children()}{:else}{text}{/if}
				</span>
			</div>
		</div>
	</a>
</li>

<style>
	li {
		display: flex;
	}
	/* Underline only the link text, not the icon. */
	a:hover {
		text-decoration: none;
	}
	a:hover .text {
		text-decoration: underline;
	}
	/* Mark the current page distinctly from the keyboard selection highlight. */
	a[aria-current='page'] .text {
		font-weight: 700;
	}
</style>
