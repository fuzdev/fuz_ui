<script lang="ts">
	import { page } from '$app/state';

	import ApiIndex from '#lib/ApiIndex.svelte';
	import { DOCS_PATH } from '#lib/docs_helpers.svelte.ts';
	import { href_is_current_page } from '#lib/page_helpers.ts';

	// TODO this is a big strange because we use this page component in tomes, maybe it should be a separate component?
	const at_root = $derived(href_is_current_page(DOCS_PATH, page.url));
</script>

<ApiIndex minimal={at_root} />
