<!--
@component

An `Svg` that sits with text: `1em` square, inline, and never squeezed by a flex container. Use
`Svg` itself for a graphic that scales to its container or takes an explicit `size`. In an
`icon_button`, use `Svg`, which fills the square.

It's hidden from assistive tech unless it's given a `label` or `aria-label` prop. The data's own
`label` doesn't count. Pass one when the icon stands alone outside a button. For an icon-only
button, name the button and not the icon.
-->
<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import Svg from './Svg.svelte';

	const {
		size = '1em',
		inline = true,
		shrink = false,
		style,
		label,
		...rest
	}: ComponentProps<typeof Svg> = $props();

	const decorative = $derived(label === undefined && rest['aria-label'] === undefined);
</script>

<Svg
	{...rest}
	{label}
	aria-hidden={rest['aria-hidden'] ?? (decorative ? 'true' : undefined)}
	{size}
	{inline}
	{shrink}
	style={style ? `max-width: none; ${style}` : 'max-width: none'}
/>
