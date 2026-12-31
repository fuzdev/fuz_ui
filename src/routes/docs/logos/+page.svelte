<script lang="ts">
	import Code from '@fuzdev/fuz_code/Code.svelte';
	import { tome_get_by_slug } from '#lib/tome.ts';
	import TomeContent from '#lib/TomeContent.svelte';
	import TomeLink from '#lib/TomeLink.svelte';
	import Svg from '#lib/Svg.svelte';
	import * as logos from '#lib/logos.ts';
	import { project_items } from '#lib/projects.ts';
	import type { SvgData } from '#lib/svg.ts';

	const TOME_SLUG = 'logos';

	const tome = tome_get_by_slug(TOME_SLUG);

	const third_party_urls: Record<string, string | undefined> = {
		logo_github: 'https://github.com/',
		logo_mdn: 'https://developer.mozilla.org/'
	};

	// projects in the order of `projects.ts`, then the projects it doesn't list, then the rest
	const logo_entries = Object.entries(logos)
		.map(([name, data]: [string, SvgData]) => {
			const index = project_items.findIndex((item) => item.logo === data);
			const third_party_url = third_party_urls[name];
			return {
				name,
				data,
				url:
					project_items[index]?.url ??
					third_party_url ??
					`https://github.com/fuzdev/${name.slice('logo_'.length)}`,
				order: index !== -1 ? index : project_items.length + (third_party_url ? 1 : 0)
			};
		})
		// by name too, since in dev the server and the browser order a module's exports differently
		.sort((a, b) => a.order - b.order || (a.name < b.name ? -1 : 1));
</script>

<TomeContent {tome}>
	<section>
		<p>
			Fuz includes a number of logos available as data that can be mounted with the
			<TomeLink slug="Svg" /> component. Only the ones you use are included in your bundle.
		</p>
	</section>
	<section>
		<ul class="flex flex-wrap:wrap justify-content:center gap_lg text-align:center unstyled">
			{#each logo_entries as { name, data, url } (name)}
				<li>
					<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
					<a class="box" href={url}>
						<Svg {data} size="var(--icon_size_xl3)" />
					</a>
					<Code content={`<Svg data={${name}} />`} />
				</li>
			{/each}
		</ul>
	</section>
</TomeContent>

<style>
	li {
		margin-bottom: var(--space_xl7);
	}

	li :global(svg) {
		background-color: var(--shade_05);
	}

	a {
		--text_color: var(--text_90);
		margin-bottom: var(--space_lg);
	}
</style>
