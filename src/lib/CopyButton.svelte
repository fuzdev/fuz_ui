<!--
@component

A button that copies `text` to the clipboard. For a moment it shows whether the copy worked, and it
announces that to screen readers. A copy that failed is neither thrown nor logged: `children` get
it as `failed`.
-->
<script lang="ts">
	import type { OmitStrict } from '@fuzdev/fuz_util/types.ts';
	import type { Snippet } from 'svelte';
	import type { SvelteHTMLElements } from 'svelte/elements';
	import { scale, slide } from 'svelte/transition';

	import { announce } from './announce.ts';
	import { icon_checkmark, icon_copy } from './icons.ts';
	import Svg from './Svg.svelte';
	import { fuz_ui_texts_context } from './fuz_ui_texts.ts';
	import { tooltip } from './tooltip_state.svelte.ts';

	const {
		text,
		copied_display_duration = 1000,
		allow_copying_empty_string,
		icon_button = true,
		oncopy,
		onclick,
		disabled: disabled_prop,
		children,
		title,
		...rest
	}: OmitStrict<SvelteHTMLElements['button'], 'children' | 'title' | 'oncopy'> & {
		/**
		 * The text to copy. Unless `disabled` is given, `null` disables the button, and so does an
		 * empty string without `allow_copying_empty_string`.
		 */
		text: string | null;
		/**
		 * The button's tooltip (see `tooltip`), not the browser's. It names the button, or
		 * describes one with `children`, whose content names it. Defaults to the
		 * `copy_to_clipboard` text.
		 */
		title?: string | undefined;
		/**
		 * How long the button shows that it copied, or failed to, in milliseconds.
		 * @default 1000
		 */
		copied_display_duration?: number;
		allow_copying_empty_string?: boolean;
		/**
		 * Whether the button has the `icon_button` class, which one with `children` never does.
		 * @default true
		 */
		icon_button?: boolean;
		/** Called with the text after it was copied, and not when copying failed. */
		oncopy?: (text: string, e: MouseEvent) => void;
		children?: Snippet<[copied: boolean, failed: boolean]>;
	} = $props();

	const get_texts = fuz_ui_texts_context.get();
	const texts = $derived(get_texts());

	const tooltip_props = $derived(tooltip(title ?? texts.copy_to_clipboard(), { label: !children }));

	// These are for visual feedback
	let copied = $state.raw(false);
	let failed = $state.raw(false);
	let copy_timeout: NodeJS.Timeout | undefined;

	const copy = async (e: MouseEvent & { currentTarget: HTMLElement }) => {
		const el = e.currentTarget; // `null` after the `await`
		clearTimeout(copy_timeout);
		const copying = text; // `text` may change during the `await`
		if (copying === null) return; // allows copying ''

		copied = false;
		failed = false;

		try {
			await navigator.clipboard.writeText(copying);
			copied = true;
		} catch (_err) {
			failed = true;
		}
		announce(copied ? texts.copied() : texts.copy_failed(), el);

		// Reset after display duration
		copy_timeout = setTimeout(() => {
			copied = false;
			failed = false;
		}, copied_display_duration);

		if (copied) oncopy?.(copying, e);
	};
</script>

<button
	type="button"
	{...tooltip_props}
	{...rest}
	aria-label={rest['aria-label'] ?? tooltip_props['aria-label']}
	class={[
		'copy-button',
		{ icon_button: children ? false : icon_button, copied, failed, palette_c: failed },
		rest.class
	]}
	onclick={(e) => {
		onclick?.(e); // before the internal handler, which is async
		void copy(e);
	}}
	disabled={disabled_prop ?? (allow_copying_empty_string ? text === null : !text)}
>
	{#if children}
		{@render children(copied, failed)}
	{:else if copied}
		<!-- `span`s, since a `button` holds phrasing content; `block` for the transitions, inline so it needs no class extraction -->
		<span style:display="block" style:width="100%" in:scale={{ duration: 200 }}>
			<Svg data={icon_checkmark} />
		</span>
	{:else}
		<span style:display="block" style:width="100%" in:slide><Svg data={icon_copy} /></span>
	{/if}
</button>
