<script lang="ts">
	import { ensure_start, strip_start } from '@fuzdev/fuz_util/string.ts';
	import type { SvelteHTMLElements } from 'svelte/elements';
	import { DEV } from 'esm-env';

	import Svg from './Svg.svelte';
	import { logo_github } from './logos.ts';

	const {
		path,
		hash,
		href: href_prop,
		children,
		...rest
	}: SvelteHTMLElements['a'] & {
		/**
		 * A path on GitHub, like `owner/repo` or `owner/repo/blob/main/file.ts`, or a full
		 * GitHub url. It's required unless `href` is given.
		 *
		 * The default text is shortened from it: a file's path in its repo, or `owner/repo#123`
		 * for an issue or a pull request.
		 */
		path?: string;
		/** URL fragment to append, with or without the `#`. */
		hash?: string;
	} = $props();

	if (DEV) {
		$effect.pre(() => {
			if (!path && !href_prop) {
				throw new Error('GithubLink requires either `path` or `href` prop');
			}
		});
	}

	const href = $derived(
		(href_prop ??
			(path
				? path.startsWith('https://')
					? path
					: `https://github.com/${strip_start(path, '/')}`
				: '')) + (hash ? ensure_start(hash, '#') : '')
	);

	// extract meaningful display text from the path
	const final_children = $derived(
		children ??
			(() => {
				if (!path) return href || '';
				const path_part = strip_start(path.replace('https://github.com/', ''), '/');

				// for file/tree paths like "owner/repo/blob/main/src/file.ts" -> "src/file.ts"
				const blob_regex = /^[^/]+\/[^/]+\/(?:blob|tree)\/[^/]+\/(.+)$/;
				const blob_match = blob_regex.exec(path_part);
				if (blob_match) return blob_match[1]!;

				// for issue/PR like "owner/repo/issues/123" -> "owner/repo#123"
				const issue_regex = /^([^/]+\/[^/]+)\/(issues|pull)\/(\d+)/;
				const issue_match = issue_regex.exec(path_part);
				if (issue_match) return `${issue_match[1]}#${issue_match[3]}`;

				// default to the full path (typically "owner/repo")
				return path_part;
			})()
	);
</script>

<!-- TODO -next-line doesnt work? -->
<!-- eslint-disable svelte/no-navigation-without-resolve -->
<a {...rest} {href} class={['github-link white-space:nowrap', rest.class]} rel="noopener">
	<Svg data={logo_github} inline size="var(--icon_size_xs)" class="mx_xs3 vertical-align:middle" />
	{#if typeof final_children === 'string'}
		<span class="font_family_mono">{final_children}</span>
	{:else if final_children}
		{@render final_children()}
	{/if}
</a>
