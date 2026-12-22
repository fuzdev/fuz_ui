<!--
@component

The image at `src`. It's an `<svg>` around an `<image>` when `src` ends in `.svg`, and an `<img>`
otherwise.
-->
<script lang="ts">
	import type { SvelteHTMLElements } from 'svelte/elements';

	const {
		src,
		label,
		size,
		width,
		height,
		svg_attrs,
		img_attrs,
		...rest
	}: // the intersection makes rest shared attributes valid for whichever branch renders. branch-specific attributes go in `svg_attrs`/`img_attrs`
		SvelteHTMLElements['img'] &
			SvelteHTMLElements['svg'] & {
				src: string;
				/** The accessible name, which is the `alt` of an `<img>`. */
				label?: string;
				/** The width and height as one CSS length, each overridden by the prop of its name. */
				size?: string;
				/** The width as a CSS length, over `size`. */
				width?: string;
				/** The height as a CSS length, over `size`. */
				height?: string;
				/** Attributes for the `<svg>`, unused when an `<img>` renders. */
				svg_attrs?: SvelteHTMLElements['svg'];
				/** Attributes for the `<img>`, unused when an `<svg>` renders. */
				img_attrs?: SvelteHTMLElements['img'];
			} = $props();

	const final_width = $derived(width ?? size);
	const final_height = $derived(height ?? size);
</script>

{#if src.endsWith('.svg')}
	<svg
		role="img"
		{...rest}
		{...svg_attrs}
		aria-label={label ?? svg_attrs?.['aria-label'] ?? rest['aria-label']}
		style:width={final_width}
		style:height={final_height}
	>
		<image href={src} class="width:100% height:100%" />
	</svg>
{:else}
	<img
		{...rest}
		{...img_attrs}
		{src}
		alt={label ?? img_attrs?.alt ?? rest.alt}
		style:width={final_width}
		style:height={final_height}
	/>
{/if}
