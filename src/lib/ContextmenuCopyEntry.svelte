<!--
@component

A contextmenu entry that copies text to the clipboard, labeled with a preview of what it
copies.

Without `load_content`, the click writes `content` with no await before the write, so the
browser still sees the click's user activation. A write the browser refuses is logged, keeps
the menu open, and marks the entry failed. A copy that worked is announced to screen readers.
-->
<script lang="ts">
	import { tick, type ComponentProps, type Snippet } from 'svelte';
	import type { Thunk } from '@fuzdev/fuz_util/function.ts';
	import type { OmitStrict } from '@fuzdev/fuz_util/types.ts';
	import { truncate } from '@fuzdev/fuz_util/string.ts';

	import { announce } from './announce.ts';
	import ContextmenuEntry from './ContextmenuEntry.svelte';
	import {
		contextmenu_context,
		type ContextmenuActivateResult,
		type ContextmenuState
	} from './contextmenu_state.svelte.ts';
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
		/**
		 * The text to copy, or a thunk, read for the preview and again on the click. Empty text
		 * copies nothing.
		 */
		content: string | Thunk<string> | undefined;
		/**
		 * Loads the text to copy, for when `content` isn't loaded yet or its read failed. A
		 * click awaits it and copies what it resolves to, `''` included, and nothing for `null`
		 * or `undefined`. `content` and `preview` then only preview.
		 *
		 * A rejection keeps the menu open and shows its message on the entry. The browser can
		 * refuse the write when the load outlasts the click's user activation. Then the menu
		 * stays open and the entry asks to copy again, and the next click writes the loaded
		 * text without loading again.
		 */
		load_content?: (() => Promise<string | null | undefined>) | undefined;
		/** The entry's label, by default the `contextmenu_copy` text. */
		label?: string | undefined;
		/** Shown instead of a preview of `content`. */
		preview?: string | undefined;
		/** The preview's length limit, its `...` included. */
		preview_limit?: number | undefined;
		show_preview?: boolean | undefined;
		/** Replaces the label and preview. */
		children?: Snippet | undefined;
	} = $props();

	const get_contextmenu = contextmenu_context.get();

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
	 * writes it at once, so copying again never waits on another load (a load
	 * that always outlasts the click would ask again forever). This entry's own: it
	 * unmounts with its menu.
	 */
	let loaded: string | null = null;

	/** The browser's own error, which the entry shows nowhere, only that the copy failed. */
	const log_copy_error = (error: unknown): void => {
		console.error('failed to copy text: ', error); // eslint-disable-line no-console
	};

	/**
	 * Announces a copy. The message is about what the menu opened on and not the entry, which is
	 * gone once the menu closes. It waits a tick, so an entry that's still about to announce its
	 * run as loading does so first, and not over this.
	 */
	const announce_copied = async (target: ContextmenuState['target']): Promise<void> => {
		await tick();
		announce(get_texts().copied(), target);
	};

	/** Writes `c` with no await before the write. */
	const write = (
		c: string,
		target: ContextmenuState['target']
	): ContextmenuActivateResult | Promise<ContextmenuActivateResult> => {
		const onerror = (error: unknown): ContextmenuActivateResult => {
			log_copy_error(error);
			return { ok: false };
		};
		try {
			return navigator.clipboard.writeText(c).then(() => {
				loaded = null;
				void announce_copied(target);
			}, onerror);
		} catch (error) {
			return onerror(error); // there's no `clipboard` on an insecure origin
		}
	};

	const copy_loaded = async (
		load: () => Promise<string | null | undefined>,
		target: ContextmenuState['target']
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
			log_copy_error(error);
			loaded = c;
			return { ok: false, message: texts.contextmenu_copy_again() };
		}
		void announce_copied(target);
	};

	const run = (): ContextmenuActivateResult | Promise<ContextmenuActivateResult> => {
		const { target } = get_contextmenu(); // the menu drops it as it closes
		if (loaded !== null) return write(loaded, target);
		if (load_content) return copy_loaded(load_content, target);
		const c = read_content();
		if (!c) return;
		return write(c, target);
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
