<script lang="ts">
	/**
	 * A contextmenu entry that copies text to the clipboard, labeled with a
	 * preview of what it copies.
	 *
	 * Without `load_content` a click writes `content` at once, with no await
	 * before the write, so the browser still sees the click's user activation.
	 *
	 * @module
	 */

	import type { ComponentProps, Snippet } from 'svelte';
	import type { Thunk } from '@fuzdev/fuz_util/function.ts';
	import type { OmitStrict } from '@fuzdev/fuz_util/types.ts';
	import { truncate } from '@fuzdev/fuz_util/string.ts';

	import ContextmenuEntry from './ContextmenuEntry.svelte';
	import type { ContextmenuActivateResult } from './contextmenu_state.svelte.ts';
	import { icon_copy } from './icons.ts';
	import { fuz_ui_texts_context } from './fuz_ui_texts.ts';

	const {
		content,
		load_content,
		label,
		preview,
		preview_limit = 100,
		show_preview = true,
		children,
		...rest
	}: OmitStrict<ComponentProps<typeof ContextmenuEntry>, 'run' | 'children'> & {
		/** The text to copy, or a thunk read at click time. */
		content: string | Thunk<string> | undefined;
		/**
		 * Given only while `content` may change on loading — a file still to
		 * load, or a failed read to retry once: a click awaits it and copies
		 * what it resolves to, `''` included, nothing for `null` or
		 * `undefined`; a rejection's message shows on the entry, which stays
		 * open. `content` and `preview` then only preview. When the write after
		 * a load is refused (the wait outlasted the click's user activation),
		 * the entry stays open asking to copy again, and its next click writes
		 * what was loaded at once, without loading again.
		 */
		load_content?: (() => Promise<string | null | undefined>) | undefined;
		/** Defaults to the `contextmenu_copy` text. */
		label?: string | undefined;
		/** Shown instead of a preview of `content`. */
		preview?: string | undefined;
		/** The preview's length limit, its `...` included. */
		preview_limit?: number | undefined;
		show_preview?: boolean | undefined;
		/** Replaces the label and preview. */
		children?: Snippet | undefined;
	} = $props();

	const get_texts = fuz_ui_texts_context.get();
	const texts = $derived(get_texts());

	const read_content = () => (typeof content === 'function' ? content() : content);

	const final_preview: string | undefined = $derived.by(() => {
		if (!show_preview) return undefined;
		const p = preview ?? read_content();
		return p ? truncate(p, preview_limit) : undefined;
	});

	/**
	 * What a load resolved to when its write was refused — the next click
	 * writes it at once, so copying again never waits on another load (a read
	 * that keeps failing would ask again forever). This entry's own: it
	 * unmounts with its menu.
	 */
	let loaded: string | null = null;

	/** Writes `c` with no await before the write. */
	const write = (c: string, onwritten?: () => void): Promise<ContextmenuActivateResult> | void => {
		try {
			return navigator.clipboard.writeText(c).then(
				() => {
					onwritten?.();
				},
				(error: unknown) => {
					console.error('failed to copy text: ', error);
				}
			);
		} catch (error) {
			console.error('failed to copy text: ', error);
		}
	};

	const copy_loaded = async (
		load: () => Promise<string | null | undefined>
	): Promise<ContextmenuActivateResult> => {
		// a rejection is the menu's to show — it keeps the menu open with the message
		const c = await load();
		// an empty file copies as empty — only no content at all copies nothing
		if (c == null) return;
		try {
			await navigator.clipboard.writeText(c);
		} catch (error) {
			// the wait can outlast the click's user activation — loaded now, so
			// the menu stays open and a second click copies at once
			console.error('failed to copy text: ', error);
			loaded = c;
			return { ok: false, message: texts.contextmenu_copy_again() };
		}
	};

	const run = (): ContextmenuActivateResult | Promise<ContextmenuActivateResult> => {
		if (loaded !== null) {
			return write(loaded, () => {
				loaded = null;
			});
		}
		if (load_content) return copy_loaded(load_content);
		const c = read_content();
		if (!c) return;
		return write(c);
	};
</script>

<ContextmenuEntry icon={icon_copy} {run} {...rest}>
	{#if children}
		{@render children()}
	{:else}
		<span>
			{label ?? texts.contextmenu_copy()}
			{#if final_preview}
				<small class="ml_xs">{final_preview}</small>
			{/if}
		</span>
	{/if}
</ContextmenuEntry>
