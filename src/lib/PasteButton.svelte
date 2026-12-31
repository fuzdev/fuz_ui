<!--
@component

A button that reads the clipboard's text and passes it to `onclipboardtext`. The browser may ask the
user first. When the read fails, or they decline, nothing shows it unless you handle `onerror`.
-->
<script lang="ts">
	import type { SvelteHTMLElements } from 'svelte/elements';

	import type { OmitStrict } from '@fuzdev/fuz_util/types.ts';

	import { fuz_ui_texts_context } from './fuz_ui_texts.ts';
	import { tooltip } from './tooltip_state.svelte.ts';

	const {
		onclipboardtext,
		onerror,
		onclick,
		children,
		title,
		...rest
	}: OmitStrict<SvelteHTMLElements['button'], 'title' | 'onerror'> & {
		onclipboardtext: (text: string) => void;
		/**
		 * The button's tooltip (see `tooltip`), not the browser's. It describes the button, whose
		 * content names it. Defaults to the `paste_from_clipboard` text.
		 */
		title?: string | undefined;
		/**
		 * Called when the clipboard can't be read. Without it, the error is swallowed. An error
		 * that `onclipboardtext` throws doesn't come here.
		 */
		onerror?: (error: Error) => void;
	} = $props();

	const get_texts = fuz_ui_texts_context.get();
	const texts = $derived(get_texts());
</script>

<button
	type="button"
	{...tooltip(title ?? texts.paste_from_clipboard())}
	{...rest}
	class={['paste-button', rest.class]}
	onclick={async (e) => {
		onclick?.(e); // before the await, so it stays in the user gesture context
		let text: string;
		try {
			text = await navigator.clipboard.readText();
		} catch (error) {
			onerror?.(error as Error); // a `DOMException`, or a `TypeError` with no `navigator.clipboard`
			return;
		}
		onclipboardtext(text);
	}}
>
	{#if children}{@render children()}{:else}{texts.paste()}{/if}
</button>
