<!--
@component

A small line graph of `values`, as an inline svg. To compare several, pass them all the same
`max`. Otherwise each stretches to its own largest value.

The line has the `color` in effect. It fades where values are low, linearly whatever the
`scale`, so it still shows how large a value is.

@cssprop --sparkline_bg - background behind the line, a light wash of `currentColor` by default
-->
<script lang="ts">
	import type { OmitStrict } from '@fuzdev/fuz_util/types.ts';
	import type { SvelteHTMLElements } from 'svelte/elements';

	import { sparkline_geometry, type SparklineScale } from './sparkline.ts';

	const {
		values,
		max,
		scale = 'linear',
		width = 100,
		height = 24,
		stroke_width = 2,
		alpha_floor = 0.4,
		end_dot = false,
		label,
		...rest
	}: OmitStrict<
		SvelteHTMLElements['svg'],
		'values' | 'width' | 'height' | 'scale' | 'viewBox' | 'role' | 'aria-label' | 'aria-hidden'
	> & {
		/** Numbers from 0 up. Fewer than two draw no line or dot. */
		values: Array<number>;
		/**
		 * The value drawn at full height and full alpha, as is any above it. Defaults to the
		 * largest of `values`. A max of 0 or less counts as 1.
		 */
		max?: number;
		/**
		 * The vertical scale of the line (see `SparklineScale`), which doesn't affect its fade.
		 * @default 'linear'
		 */
		scale?: SparklineScale;
		/**
		 * The width of the svg in px.
		 * @default 100
		 */
		width?: number;
		/**
		 * The height of the svg in px.
		 * @default 24
		 */
		height?: number;
		stroke_width?: number;
		/**
		 * The line's alpha at a value of 0, scaling linearly to 1 at `max`.
		 * @default 0.4
		 */
		alpha_floor?: number;
		/** Whether to draw a dot at the last point. */
		end_dot?: boolean;
		/** The accessible name. Without one the svg is `aria-hidden`. */
		label?: string;
	} = $props();

	const gradient_id = $props.id();

	const geometry = $derived(
		sparkline_geometry(values, { width, height, max, scale, stroke_width, alpha_floor, end_dot })
	);
</script>

<svg
	{...rest}
	{width}
	{height}
	viewBox="0 0 {width} {height}"
	role={label ? 'img' : undefined}
	aria-label={label}
	aria-hidden={label ? undefined : true}
>
	{#if geometry}
		<defs>
			<linearGradient
				id={gradient_id}
				gradientUnits="userSpaceOnUse"
				x1="0"
				y1="0"
				x2={width}
				y2="0"
			>
				{#each geometry.stops as stop, index (index)}
					<stop offset={stop.offset} stop-color="currentColor" stop-opacity={stop.opacity} />
				{/each}
			</linearGradient>
		</defs>
		<polyline
			points={geometry.points}
			fill="none"
			stroke="url(#{gradient_id})"
			stroke-width={stroke_width}
			stroke-linejoin="round"
			stroke-linecap="round"
		/>
		{#if end_dot}
			<circle
				cx={geometry.end_x}
				cy={geometry.end_y}
				r={geometry.dot_radius}
				fill="currentColor"
				fill-opacity={geometry.end_alpha}
			/>
		{/if}
	{/if}
</svg>

<style>
	svg {
		background: var(--sparkline_bg, color-mix(in oklab, currentColor 8%, transparent));
		border-radius: var(--border_radius_xs);
	}
</style>
