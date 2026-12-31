<!--
@component

Picks a hue in degrees with a slider, a number field, and a strip of the hues to click. The slider
stays in 0 to 359, but the number field takes any number, so `value` can be outside it.
-->
<script lang="ts">
	import { parse_hue, type Hue } from '@fuzdev/fuz_util/colors.ts';
	import { clamp } from '@fuzdev/fuz_util/maths.ts';
	import type { Snippet } from 'svelte';
	import type { SvelteHTMLElements } from 'svelte/elements';

	import { fuz_ui_texts_context } from './fuz_ui_texts.ts';

	let {
		value = $bindable(180),
		children,
		...rest
	}: SvelteHTMLElements['div'] & {
		value?: Hue;
		/** A title, which names the inputs too. */
		children?: Snippet;
	} = $props();

	const get_texts = fuz_ui_texts_context.get();
	const texts = $derived(get_texts());

	const id = $props.id();

	const on_input_event = (e: Event & { currentTarget: EventTarget & HTMLInputElement }) => {
		const parsed = parse_hue(e.currentTarget.value);
		if (parsed === null) return;
		value = parsed;
	};

	let el: HTMLInputElement | undefined = $state.raw();

	const set_hue_from_minimap = (e: MouseEvent & { currentTarget: EventTarget & HTMLElement }) => {
		const rect = e.currentTarget.getBoundingClientRect();
		const pct = (e.clientX - rect.x) / rect.width;
		// a click's position is rounded, so it can fall just outside the strip
		value = clamp(Math.floor(360 * pct), 0, 359);
		el?.focus();
	};
</script>

<!-- TODO consider making this a text input or otherwise editable directly -->
<div {...rest} class={['hue-input', rest.class]} style:--hue={value}>
	<label class="unstyled">
		{#if children}<div class="title" id="{id}-title">{@render children()}</div>{/if}
		<div class="preview">
			{texts.hue_field()}
			<input type="number" step="0" class="hue" {value} oninput={on_input_event} />
		</div>
	</label>
	<div class="minimap-wrapper">
		<div class="minimap" onclick={set_hue_from_minimap} aria-hidden="true"></div>
	</div>
	<input
		bind:this={el}
		type="range"
		id="{id}-range"
		aria-label={texts.hue()}
		aria-labelledby={children ? `${id}-title ${id}-range` : undefined}
		{value}
		oninput={on_input_event}
		min="0"
		max="359"
	/>
</div>

<style>
	.hue-input {
		--outline_color: oklch(0.65 0.13 var(--hue));
		/* TODO @many figure these variables out so they're easily customized (similar pattern in a lot of places) */
		/* --thumb_background_color: oklch(0.6 0.13 var(--hue)); */
	}
	.preview {
		background-color: oklch(0.6 0.13 var(--hue));
		/* mirror the `min-height: var(--input_height)` that fuz_css gives the sibling inputs,
		so the preview tracks their height even when `--input_height` is customized */
		min-height: var(--input_height);
		margin: 0;
		display: flex;
		flex-direction: row;
		align-items: center;
		font-weight: 700;
		color: var(--shade_00);
		padding-left: var(--space_xl2);
		border-top-left-radius: var(--border_radius, var(--border_radius_md));
		border-top-right-radius: var(--border_radius, var(--border_radius_md));
	}
	.minimap-wrapper {
		/* inset the strip to line up with the range input's padded track, and fill the inset
			with the gradient's endpoint color (hue 0 = 360) so the strip reads edge to edge */
		padding: 0 var(--input_padding_x);
		background: oklch(0.6 0.13 0);
	}
	.minimap {
		/* sweep the OKLCH hue circle at constant lightness/chroma so the strip
			matches what the hue knobs actually produce */
		background: linear-gradient(
			90deg in oklch longer hue,
			oklch(0.6 0.13 0) 0%,
			oklch(0.6 0.13 360) 100%
		);
		height: var(--space_lg);
	}
	/* TODO generic way to make this seamless? */
	input {
		border-top-left-radius: 0;
		border-top-right-radius: 0;
	}
	.hue {
		width: 10rem;
		min-width: 10rem;
		margin-left: var(--space_lg);
		font-size: var(--font_size_md);
		text-align: center;
		background-color: transparent;
		border: none;
		border-radius: var(--border_radius, var(--border_radius_md));
		color: var(--shade_00);
	}
</style>
