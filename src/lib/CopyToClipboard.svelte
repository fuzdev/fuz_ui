<script lang="ts">
	import type { OmitStrict } from '@fuzdev/fuz_util/types.ts';
	import type { Snippet } from 'svelte';
	import type { SvelteHTMLElements } from 'svelte/elements';
	import { scale, slide } from 'svelte/transition';

	import { icon_checkmark, icon_copy } from './icons.ts';
	import Svg from './Svg.svelte';
	import { fuz_ui_labels_context } from './fuz_ui_labels.ts';

	// TODO @many should this have the Button suffix?

	// TODO add docs entry, see also PasteFromClipboard.svelte

	const {
		text,
		copied_display_duration = 1000,
		allow_copying_empty_string,
		icon_button = true,
		oncopy,
		onclick,
		disabled: disabled_prop,
		children,
		...rest
	}: OmitStrict<SvelteHTMLElements['button'], 'children'> & {
		text: string | null;
		copied_display_duration?: number;
		allow_copying_empty_string?: boolean;
		/**
		 * Defaults to `true`, ignored if `children` is provided.
		 */
		icon_button?: boolean;
		oncopy?: (text: string | null, e: MouseEvent) => void;
		children?: Snippet<[copied: boolean, failed: boolean]>;
	} = $props();

	const get_labels = fuz_ui_labels_context.get();
	const labels = $derived(get_labels());

	// These are for visual feedback
	let copied = $state.raw(false);
	let failed = $state.raw(false);
	let copy_timeout: NodeJS.Timeout | undefined;

	const copy = async (e: MouseEvent) => {
		clearTimeout(copy_timeout);
		if (text === null) return; // allows copying ''

		copied = false;
		failed = false;

		try {
			await navigator.clipboard.writeText(text);
			copied = true;
		} catch (_err) {
			failed = true;
			return;
		}

		// Reset after display duration
		copy_timeout = setTimeout(() => {
			copied = false;
		}, copied_display_duration);

		oncopy?.(text, e);
	};
</script>

<button
	type="button"
	title={labels.copy_to_clipboard()}
	{...rest}
	class={[
		'copy-to-clipboard',
		rest.class,
		{ icon_button: children ? false : icon_button, copied, failed, palette_c: failed }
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
		<div style:width="100%" in:scale={{ duration: 200 }}><Svg data={icon_checkmark} /></div>
	{:else}
		<div style:width="100%" in:slide><Svg data={icon_copy} /></div>
	{/if}
</button>
