<script lang="ts">
	import { page } from '$app/state';
	import { strip_start } from '@fuzdev/fuz_util/string.ts';
	import { goto } from '$app/navigation';
	import { onMount, type Snippet } from 'svelte';

	import { fuz_ui_labels_context } from './fuz_ui_labels.ts';
	import SplitLabel from './SplitLabel.svelte';

	const {
		host = '',
		path = page.url.pathname,
		auto = true,
		children
	}: {
		/**
		 * The target host to redirect to. Defaults to `''` (relative URL).
		 */
		host?: string;
		/**
		 * The target path to redirect to. Defaults to the current `location.pathname`.
		 */
		path?: string;
		/**
		 * Should the redirect happen automatically without user input? Defaults to `true`.
		 */
		auto?: boolean;
		children?: Snippet<[url: string]>;
	} = $props();

	const get_labels = fuz_ui_labels_context.get();
	const labels = $derived(get_labels());

	const url = $derived(host + path);

	onMount(() => {
		if (!auto) return;
		// `goto` rejects URLs that aren't routes of this app, like static files, other apps,
		// and other hosts, which navigate the browser itself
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
		<SplitLabel label={labels.redirect_to} slots={['url']}>
			{#snippet children()}
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
				<a href={url}>{strip_start(url, 'https://')}</a>
			{/snippet}
		</SplitLabel>
	</p>
{/if}
