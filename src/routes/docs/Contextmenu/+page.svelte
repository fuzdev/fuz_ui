<script lang="ts">
	import DeclarationLink from '#lib/DeclarationLink.svelte';
	import TomeContent from '#lib/TomeContent.svelte';
	import TomeSection from '#lib/TomeSection.svelte';
	import TomeSectionHeader from '#lib/TomeSectionHeader.svelte';
	import { tome_get_by_slug } from '#lib/tome.ts';
	import Introduction from './Introduction.svelte';
	import Discussion from './Discussion.svelte';
	import ExampleFull from './ExampleFull.svelte';
	import ExampleBasic from './ExampleBasic.svelte';
	import ExampleCustomInstance from './ExampleCustomInstance.svelte';
	import ExampleSelectText from './ExampleSelectText.svelte';
	import ExampleDisableDefaultBehaviors from './ExampleDisableDefaultBehaviors.svelte';
	import ExampleDefaultBehaviors from './ExampleDefaultBehaviors.svelte';
	import { selected_contextmenu_root_component_context } from './selected_root_component.svelte.ts';

	const TOME_SLUG = 'Contextmenu';

	const tome = tome_get_by_slug(TOME_SLUG);

	selected_contextmenu_root_component_context.set();

	// TODO examples for error, async
</script>

<!-- TODO demonstrate usage of a custom `link_snippet` and `linkProps`  -->
<TomeContent {tome}>
	<Introduction />
	<ExampleBasic />
	<ExampleDefaultBehaviors />
	<ExampleSelectText />
	<ExampleDisableDefaultBehaviors />
	<ExampleCustomInstance />
	<TomeSection>
		<TomeSectionHeader text="Custom entries" />
		<p>
			An entry component of your own registers itself while it initializes, with
			<code>contextmenu.add_entry(() => run, () => disabled)</code> on the
			<DeclarationLink name="ContextmenuState" /> that the getter in
			<code>contextmenu_context</code> returns. Its element calls
			<code>contextmenu.activate(entry)</code> on click, and takes
			<code>{'{@attach contextmenu.focus_item(entry)}'}</code> and a <code>tabindex</code> of
			<code>-1</code>, or the keyboard's selection doesn't reach a screen reader.
			<DeclarationLink name="ContextmenuEntry" /> is made this way.
		</p>
	</TomeSection>
	<ExampleFull />
	<Discussion />
	<section>
		<aside>
			<p>
				todo: demonstrate using <code>contextmenu_attachment</code> to avoid the wrapper element
			</p>
		</aside>
		<aside>
			<p>todo: for mobile, probably change to a drawer-from-bottom design</p>
		</aside>
	</section>
</TomeContent>
