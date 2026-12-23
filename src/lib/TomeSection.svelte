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
	 * `undefined` for a top section. Throws in DEV when the section already has a header.
	 */
	export type RegisterSectionHeader = (get_fragment: () => string) => string | undefined;
	export const register_section_header_context = create_context<RegisterSectionHeader>();
	/** How many `TomeSection`s the component is inside. */
	export const section_depth_context = create_context(() => 0);
	/**
	 * The id of the `TomeSection` the component is directly inside, which is also its page
	 * link's id.
	 */
	export const section_id_context = create_context<string | undefined>();
</script>

<script lang="ts">
	import { onDestroy, type Snippet } from 'svelte';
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

	const docs_links = docs_links_context.get();

	const parent_depth = section_depth_context.get();
	const current_depth = parent_depth + 1;
	section_depth_context.set(current_depth);

	// Read parent section ID before overwriting context (undefined for root sections)
	const parent_section_id = section_id_context.get_maybe();

	// Generate unique section ID immediately (before children render)
	// Uses the counter in docs_links so the server and the client generate the same id
	const section_id = docs_links.generate_section_id();

	section_id_context.set(section_id);

	// kept when the header unmounts, so the section can still leave `fragments_onscreen`
	let get_fragment: (() => string) | undefined = $state.raw();
	let has_header = false;

	register_section_header_context.set((gf) => {
		if (DEV && has_header) {
			throw Error(
				`TomeSection already has header "${get_fragment?.()}", cannot add "${gf()}". Did you forget to wrap a TomeSectionHeader in its own TomeSection?`
			);
		}
		get_fragment = gf;
		has_header = true;
		// runs with the header, which calls this as it initializes
		onDestroy(() => {
			has_header = false;
		});
		return parent_section_id;
	});
</script>

<section
	{...rest}
	{@attach intersect(() => ({ intersecting }) => {
		const fragment = get_fragment?.();
		if (!fragment) {
			if (DEV) console.error('TomeSectionHeader must be a child of TomeSection'); // eslint-disable-line no-console
			return;
		}
		if (intersecting) {
			docs_links.fragments_onscreen.add(fragment);
		} else {
			docs_links.fragments_onscreen.delete(fragment);
		}
	})}
>
	{@render children()}
</section>
