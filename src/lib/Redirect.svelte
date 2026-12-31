<!--
@component

Redirects to `path` on `origin` in place of the current history entry, and renders a link to it
meanwhile. The redirect works without JS too.
-->
<script lang="ts">
	import { page } from '$app/state';
	import { strip_start } from '@fuzdev/fuz_util/string.ts';
	import { goto } from '$app/navigation';
	import { onMount, type Snippet } from 'svelte';

	import { fuz_ui_texts_context } from './fuz_ui_texts.ts';
	import SplitText from './SplitText.svelte';

	const {
		origin = '',
		path = page.url.pathname,
		auto = true,
		children
	}: {
		/**
		 * Where to redirect to, with the scheme, like `https://www.fuz.dev`. The default stays on the
		 * current origin.
		 * @default ''
		 */
		origin?: string;
		/** The path to redirect to. Defaults to the current page's, without its query and hash. */
		path?: string;
		/**
		 * Whether to redirect at once, and not only link to the target.
		 * @default true
		 */
		auto?: boolean;
		/** Replaces the default link, given the target's URL. */
		children?: Snippet<[url: string]>;
	} = $props();

	const get_texts = fuz_ui_texts_context.get();
	const texts = $derived(get_texts());

	const url = $derived(origin + path);

	onMount(() => {
		if (!auto) return;
		// `goto` rejects URLs that aren't routes of this app, like static files, other apps,
		// and other origins, which navigate the browser itself
		goto(url, { replace: true }).catch(() => location.replace(url));
	});
</script>

<svelte:head>
	{#if auto}<meta http-equiv="refresh" content="0; URL={url}" />{/if}
</svelte:head>

{#if children}
	{@render children(url)}
{:else}
	<p>
		<SplitText text={texts.redirect_to} slots={['url']}>
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
			<a href={url}>{strip_start(url, 'https://')}</a>
		</SplitText>
	</p>
{/if}
