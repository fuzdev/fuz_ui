<script lang="ts">
	import Code from '@fuzdev/fuz_code/Code.svelte';

	import DeclarationLink from '#lib/DeclarationLink.svelte';
	import LayerGarden from '#lib/LayerGarden.svelte';
	import { create_layer_garden } from '#lib/layer_garden.ts';
	import ModuleLink from '#lib/ModuleLink.svelte';
	import { tome_get_by_slug } from '#lib/tome.ts';
	import TomeContent from '#lib/TomeContent.svelte';
	import TomeSection from '#lib/TomeSection.svelte';
	import TomeSectionHeader from '#lib/TomeSectionHeader.svelte';

	const TOME_SLUG = 'LayerGarden';
	const tome = tome_get_by_slug(TOME_SLUG);

	// a few of the stack page's projects
	const garden = create_layer_garden({
		layers: ['apps', 'fullstack', 'frontend', 'tooling', 'utilities'],
		projects: [
			{ name: 'cord', layer: 'apps' },
			{ name: 'zzz', layer: 'apps' },
			{ name: 'fuz', layer: 'fullstack' },
			{ name: 'fuz_app', layer: 'fullstack' },
			{ name: 'fuz_css', layer: 'frontend' },
			{ name: 'fuz_ui', layer: 'frontend' },
			{ name: 'mdz', layer: 'frontend' },
			{ name: 'gro', layer: 'tooling' },
			{ name: 'tsv', layer: 'tooling' },
			{ name: 'fuz_util', layer: 'utilities' },
			{ name: 'fuz_schema', layer: 'utilities' }
		],
		foundations: [
			{ name: 'languages', items: ['TypeScript', 'Rust', 'WASM'] },
			{ name: 'frontend', items: ['Svelte', 'SvelteKit', 'Vite', 'HTML', 'CSS'] }
		]
	});
</script>

<TomeContent {tome}>
	<section>
		<p>
			<DeclarationLink name="LayerGarden" /> draws the layers of the
			<a href="https://www.fuz.dev/stack">Fuz stack</a> as a garden cut through the ground. The
			icons and the colors of the names come from <ModuleLink module_path="stack_logos.ts" />.
		</p>
		<Code
			lang="ts"
			content={`import LayerGarden from '@fuzdev/fuz_ui/LayerGarden.svelte';
import {create_layer_garden} from '@fuzdev/fuz_ui/layer_garden.ts';`}
		/>
	</section>
	<TomeSection>
		<TomeSectionHeader text="With links" />
		<p>
			<DeclarationLink name="create_layer_garden" /> lays out the stack page's layers, projects, and
			foundations. The <code>frontend</code> layer is on the ground. <code>to_href</code> says where
			each project links, and without it none does.
		</p>
		<Code
			content={`<script lang="ts">
	const garden = create_layer_garden({layers, projects, foundations});
<` +
				`/script>

<LayerGarden {garden} to_href={(node) => \`https://github.com/fuzdev/\${node.name}\`} />`}
		/>
		<LayerGarden {garden} to_href={(node) => `https://github.com/fuzdev/${node.name}`} />
	</TomeSection>
	<TomeSection>
		<TomeSectionHeader text="Compact" />
		<p>
			<code>compact</code> makes it one small image with no words or links, to show where the
			<code>active</code> project sits.
		</p>
		<Code content={`<LayerGarden {garden} active="fuz_ui" compact />`} />
		<div class="width_atmost_xs">
			<LayerGarden {garden} active="fuz_ui" compact />
		</div>
	</TomeSection>
</TomeContent>
