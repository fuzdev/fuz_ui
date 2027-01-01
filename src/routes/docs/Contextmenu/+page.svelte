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

<!-- TODO demonstrate a custom `link_entry` -->
<!-- TODO demonstrate `contextmenu_attachment` to avoid the wrapper element -->
<!-- TODO for mobile, probably change to a drawer-from-bottom design -->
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
			To make your own entry component, get the <DeclarationLink name="ContextmenuState" /> from the
			getter in <code>contextmenu_context</code>, and register the entry while the component
			initializes with <code>contextmenu.add_entry(() => run, () => disabled)</code>. On the entry's
			element, call <code>contextmenu.activate(entry)</code> on click, and add
			<code>{'{@attach contextmenu.focus_item(entry)}'}</code> and a <code>tabindex</code> of
			<code>-1</code>, which let a screen reader follow the keyboard's selection.
			<DeclarationLink name="ContextmenuEntry" /> is made this way.
		</p>
	</TomeSection>
	<ExampleFull />
	<Discussion />
</TomeContent>
