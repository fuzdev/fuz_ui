<!--
@component

A section of a tome, which holds one `TomeSectionHeader`. Sections nest, which sets the
level of their headers and of their page links.

A section with no header of its own leaves the sections inside it out of the page links.
-->
<script lang="ts" module>
	import { create_context } from './context_helpers.ts';

	/**
	 * Tells a section its header's fragment, and returns the id of the section around it,
	 * `undefined` for a top section. Throws in DEV when the section already has a header, unless
	 * this one replaces it.
	 */
	export type RegisterSectionHeader = (get_fragment: () => string) => string | undefined;
	export const register_section_header_context = create_context<RegisterSectionHeader>();
	/** How many `TomeSection`s the component is inside. */
	export const section_depth_context = create_context(() => 0);
	/**
	 * The id of the `TomeSection` the component is directly inside, which is also its page
	 * link's id.
	 */
	export const section_id_context = create_context<string>();
</script>

<script lang="ts">
	import { onDestroy, onMount, type Snippet } from 'svelte';
	import type { SvelteHTMLElements } from 'svelte/elements';
	import { DEV } from 'esm-env';

	import { intersect } from './intersect.svelte.ts';
	import { docs_links_context } from './docs_helpers.svelte.ts';

	const {
		children,
		...rest
	}: SvelteHTMLElements['section'] & {
		children: Snippet;
	} = $props();

	const docs_links = docs_links_context.get(
		'`TomeSection` requires `docs_links_context`, which `Docs` sets'
	);

	const parent_depth = section_depth_context.get();
	const current_depth = parent_depth + 1;
	section_depth_context.set(current_depth);

	// Read parent section ID before overwriting context (undefined for root sections)
	const parent_section_id = section_id_context.get_maybe();

	const section_id = $props.id();
	section_id_context.set(section_id);

	// the section's headers, more than one only while one replaces another; plain, since a teardown
	// reads the old value of state
	const headers: Array<() => string> = [];
	let get_fragment: (() => string) | undefined = $state.raw();

	const assert_one_header = (): void => {
		if (headers.length < 2) return;
		throw Error(
			`\`TomeSection\` already has header "${headers[0]!()}", cannot add "${headers.at(-1)!()}". Did you forget to wrap a \`TomeSectionHeader\` in its own \`TomeSection\`?`
		);
	};

	let mounted = false;
	if (DEV) onMount(() => void (mounted = true));

	register_section_header_context.set((get_header_fragment) => {
		headers.push(get_header_fragment);
		get_fragment = get_header_fragment;
		// runs with the header, which calls this as it initializes
		onDestroy(() => {
			headers.splice(headers.indexOf(get_header_fragment), 1);
			get_fragment = headers.at(-1);
		});
		if (DEV) {
			if (mounted) {
				// after the header it replaces, which is still here, has gone
				$effect(assert_one_header);
			} else {
				assert_one_header();
			}
		}
		return parent_section_id;
	});

	let in_view = $state.raw(false);

	// the cleanup takes the fragment that was added, whatever the header's is by then
	$effect(() => {
		const fragment = in_view && get_fragment?.();
		if (!fragment) return;
		docs_links.fragments_onscreen.add(fragment);
		return () => docs_links.fragments_onscreen.delete(fragment);
	});
</script>

<section
	{...rest}
	{@attach intersect(() => ({ intersecting }) => {
		in_view = intersecting;
		if (DEV && !headers.length) {
			const lost = Array.from(docs_links.links.values())
				.filter((link) => link.parent_id === section_id)
				.map((link) => `"${link.text}"`);
			// eslint-disable-next-line no-console
			console.error(
				"`TomeSection` has no `TomeSectionHeader`, so it's missing from the page links" +
					(lost.length ? `, and so are the sections inside it: ${lost.join(', ')}` : '')
			);
		}
	})}
>
	{@render children()}
</section>
