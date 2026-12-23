<script lang="ts">
	import type { SvelteHTMLElements } from 'svelte/elements';

	import type { OmitStrict } from '@fuzdev/fuz_util/types.ts';

	import { fuz_ui_texts_context } from './fuz_ui_texts.ts';
	import { tooltip } from './tooltip_state.svelte.ts';

	// TODO @many should this have the Button suffix?

	const {
		onclipboardtext,
		onerror,
		onclick,
		children,
		title,
		...rest
	}: OmitStrict<SvelteHTMLElements['button'], 'title'> & {
		onclipboardtext: (text: string) => void;
		/**
		 * The button's tooltip (see `tooltip`), not the browser's. It describes the button, whose
		 * content names it. Defaults to the `paste_from_clipboard` text.
		 */
		title?: string | undefined;
		/**
		 * Called when the clipboard can't be read, or when `onclipboardtext` throws. Without it,
		 * either error is swallowed.
		 */
		onerror?: (error: Error) => void;
	} = $props();

	const get_texts = fuz_ui_texts_context.get();
	const texts = $derived(get_texts());

	// TODO add docs entry, see also CopyToClipboard.svelte
</script>

<button
	type="button"
	{...tooltip(title ?? texts.paste_from_clipboard())}
	{...rest}
	class={['paste-from-clipboard', rest.class]}
	onclick={async (e) => {
		onclick?.(e); // before the await, so it stays in the user gesture context
		try {
			const text = await navigator.clipboard.readText();
			onclipboardtext(text);
		} catch (error) {
			onerror?.(error);
		}
	}}
>
	{#if children}{@render children()}{:else}{texts.paste()}{/if}
</button>
