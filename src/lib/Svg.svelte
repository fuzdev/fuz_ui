<!--
@component

Renders an `SvgData` as an inline `<svg>`.

With an accessible name it has the role `img`, so assistive tech treats it as one image. One whose
data has `annotations` doesn't, since the role can hide their text.

Untrusted `data` can't run a script or navigate. It's rendered with a fixed set of elements,
none of which is a link or takes markup or a script, and never through `@html`: an annotation's
lines are text, so markup in one shows as written. Svelte leaves event handler attributes like
`onclick` out of the server render.

Untrusted `data` can still make network requests, through a `url(...)` in a `style` or in an
attribute like `fill` or `filter`, or through a gradient's `href`. The data's `style` can also place
the svg over the rest of the page. Sanitize the data if that matters.
-->
<script lang="ts">
	import { ensure_end } from '@fuzdev/fuz_util/string.ts';
	import type { SvelteHTMLElements } from 'svelte/elements';

	import type { SvgAnnotation, SvgData } from './svg.ts';

	const DEFAULT_LINE_HEIGHT = 1.2;

	const {
		data,
		fill,
		size,
		width,
		height,
		label,
		inline,
		shrink = true,
		...rest
	}: SvelteHTMLElements['svg'] & {
		data: SvgData;
		/** Overrides `data.fill`. Without either, the fill is `currentColor`. */
		fill?: string | null;
		/**
		 * The width and height as one CSS length, each overridden by the prop of its name. Without
		 * any of the three, the svg is `--font_size` square when that's set, as in headings or a
		 * parent that sets it, and otherwise fills its container's width at the `viewBox`'s aspect
		 * ratio.
		 */
		size?: string;
		/** The width as a CSS length, over `size`. */
		width?: string;
		/** The height as a CSS length, over `size`. */
		height?: string;
		/**
		 * The accessible name, over an `aria-label` prop and `data.label`. For a decorative svg, pass
		 * `aria-hidden`.
		 */
		label?: string;
		/**
		 * Whether the svg is an inline block, aligned to the middle of its line of text.
		 * @default false
		 */
		inline?: boolean;
		/**
		 * Whether a flex container can shrink the svg below its size.
		 * @default true
		 */
		shrink?: boolean;
	} = $props();

	// `currentColor` follows the element's `color`, as a selected button's inverse text does; each
	// path's and annotation's `fill` attribute can override it
	const final_fill = $derived(fill ?? data.fill ?? 'currentColor');
	// an explicit `100%` and `aspect-ratio` rather than `auto`: an `auto`-sized svg has no natural
	// size, and Safari lays one out at zero width as a flex item where Chromium fills the space
	const final_width = $derived(width ?? size ?? 'var(--font_size, 100%)');
	const final_height = $derived(height ?? size ?? 'var(--font_size, auto)');
	const view_box = $derived(data.viewBox ?? '0 0 100 100');
	const aspect_ratio = $derived.by(() => {
		const parts = view_box.trim().split(/[\s,]+/);
		const w = Number(parts[2]);
		const h = Number(parts[3]);
		return w > 0 && h > 0 ? `${w} / ${h}` : undefined;
	});

	// an annotation's attributes for its `text` element, without the two fields that aren't attributes
	const to_text_attrs = ({
		lines: _lines,
		line_height: _line_height,
		...attrs
	}: SvgAnnotation): SvelteHTMLElements['text'] => attrs;

	const final_label = $derived(label ?? rest['aria-label'] ?? data.label);

	// a hidden svg takes no role, and neither does one with annotations, whose text the role can hide
	const role = $derived(
		(final_label || rest['aria-labelledby']) &&
			!data.annotations?.length &&
			rest['aria-hidden'] !== true &&
			rest['aria-hidden'] !== 'true'
			? 'img'
			: undefined
	);

	// merge `style` so the icon's own style and a per-instance `style` prop don't clobber each other
	const style = $derived(
		data.style && rest.style
			? ensure_end(data.style, ';') + ' ' + rest.style
			: (data.style ?? rest.style)
	);
</script>

<svg
	viewBox={view_box}
	{role}
	{...rest}
	aria-label={final_label}
	class={[{ inline }, rest.class]}
	style:width={final_width}
	style:height={final_height}
	style:aspect-ratio={aspect_ratio}
	style:flex-shrink={shrink ? 1 : 0}
	{style}
>
	{#if data.gradients}
		<defs>
			{#each data.gradients as gradient (gradient.id)}
				{#if gradient.type === 'radial'}
					<radialGradient id={gradient.id} {...gradient.attrs}>
						{#each gradient.stops as stop (stop)}
							<stop offset={stop.offset} stop-color={stop.color} stop-opacity={stop.opacity} />
						{/each}
					</radialGradient>
				{:else}
					<linearGradient id={gradient.id} {...gradient.attrs}>
						{#each gradient.stops as stop (stop)}
							<stop offset={stop.offset} stop-color={stop.color} stop-opacity={stop.opacity} />
						{/each}
					</linearGradient>
				{/if}
			{/each}
		</defs>
	{/if}
	{#if data.paths}
		{#each data.paths as path (path)}
			<path fill={final_fill} {...path} />
		{/each}
	{/if}
	{#if data.annotations}
		{#each data.annotations as annotation (annotation)}
			<!-- Svelte drops the whitespace around each line. A space left after one would be drawn,
			and would move a centered or end-anchored line off its `x`. -->
			<text fill={final_fill} {...to_text_attrs(annotation)}>
				{#each annotation.lines as line, i (i)}
					<tspan
						x={annotation.x}
						dy={i === 0 ? undefined : `${annotation.line_height ?? DEFAULT_LINE_HEIGHT}em`}
					>
						{line}
					</tspan>
				{/each}
			</text>
		{/each}
	{/if}
</svg>

<style>
	.inline {
		display: inline-block;
		position: relative;
		vertical-align: middle;
	}
</style>
