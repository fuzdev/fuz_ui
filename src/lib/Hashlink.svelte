<!--
@component

A `#` link to a section, and beside it the link's target, an invisible element with
`fragment` as its `id`. Give the parent `position: relative` to anchor the target, and reveal
the link when the parent is hovered with `.parent:hover { --hashlink_opacity: 1; }`.

@cssprop --hashlink_opacity - opacity at rest, `0` by default; focus and narrow screens show
the link regardless
@cssprop --hashlink_font_size - font size, `--font_size_lg` by default; `1em` sizes it with
its row
-->
<script lang="ts">
	import type { SvelteHTMLElements } from 'svelte/elements';

	import { fuz_ui_texts_context } from './fuz_ui_texts.ts';

	const { fragment, children, ...rest }: SvelteHTMLElements['a'] & { fragment: string } = $props();

	const get_texts = fuz_ui_texts_context.get();
	const texts = $derived(get_texts());
</script>

<a
	{...rest}
	aria-label={rest['aria-label'] ?? texts.hashlink()}
	class={['hashlink', rest.class]}
	href="#{fragment}"
>
	{#if children}{@render children()}{:else}#{/if}
</a>
<span class="hashlink-scroll-target" id={fragment} aria-hidden="true"></span>

<style>
	.hashlink {
		flex-shrink: 0;
		font-size: var(--hashlink_font_size, var(--font_size_lg));
		padding: 0 var(--space_sm);
		margin-left: var(--space_sm);
		opacity: var(--hashlink_opacity, 0);
		transition: opacity var(--duration_2);
	}

	/* a keyboard user reaches it without hovering, so focus reveals it */
	.hashlink:focus-visible {
		opacity: 1;
	}

	.hashlink-scroll-target {
		position: absolute;
		top: calc(var(--font_size, var(--font_size_md)) * -4);
		left: 0;
	}

	/* sync this breakpoint with `Docs` */
	@media (max-width: 800px) {
		.hashlink {
			opacity: 1;
		}
	}
</style>
