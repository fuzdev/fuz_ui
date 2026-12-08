<script lang="ts">
	import type { SvelteHTMLElements } from 'svelte/elements';

	import { fuz_ui_texts_context } from './fuz_ui_texts.ts';

	// TODO @many should this have the Button suffix?

	const {
		onclipboardtext,
		onerror,
		onclick,
		children,
		...rest
	}: SvelteHTMLElements['button'] & {
		onclipboardtext: (text: string) => void;
		onerror?: (error: Error) => void;
	} = $props();

	const get_texts = fuz_ui_texts_context.get();
	const texts = $derived(get_texts());

	// TODO add docs entry, see also CopyToClipboard.svelte
</script>

<button
	type="button"
	title={texts.paste_from_clipboard()}
	{...rest}
	class="paste-from-clipboard {rest.class}"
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
