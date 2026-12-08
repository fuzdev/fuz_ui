<script lang="ts">
	import Code from '@fuzdev/fuz_code/Code.svelte';

	import { tome_get_by_slug } from '#lib/tome.ts';
	import TomeContent from '#lib/TomeContent.svelte';
	import TomeSection from '#lib/TomeSection.svelte';
	import TomeSectionHeader from '#lib/TomeSectionHeader.svelte';
	import ModuleLink from '#lib/ModuleLink.svelte';
	import DeclarationLink from '#lib/DeclarationLink.svelte';
	import LabelsDemo from './LabelsDemo.svelte';

	const TOME_SLUG = 'labels';
	const tome = tome_get_by_slug(TOME_SLUG);
</script>

<TomeContent {tome}>
	<section>
		<p>
			The text fuz_ui's components show on their own (control titles, accessible names, option
			names) comes from <DeclarationLink name="FuzUiLabels" /> in
			<ModuleLink module_path="fuz_ui_labels.ts" />, English by default. An app in another language
			sets <DeclarationLink name="fuz_ui_labels_context" /> once, at its root.
		</p>
		<LabelsDemo />
	</section>

	<TomeSection>
		<TomeSectionHeader text="Setting the labels" />
		<p>
			The context holds a getter, so a getter that reads the app's locale swaps every label in place
			when the locale changes. Either hold one labels object per locale and swap it whole:
		</p>
		<Code
			lang="ts"
			content={`import {fuz_ui_labels_context} from '@fuzdev/fuz_ui/fuz_ui_labels.ts';

// the root layout
fuz_ui_labels_context.set(() => fuz_ui_labels_by_locale[locale_state.locale]);`}
		/>
		<p>
			Or hand over one object of functions that read the locale themselves, such as compiled
			messages:
		</p>
		<Code
			lang="ts"
			content={`import {m} from '$lib/paraglide/messages.js';

fuz_ui_labels_context.set(() => m);`}
		/>
		<p>
			Every key is required: a label fuz_ui adds is a type error where an app translates, rather
			than English left silently on its pages. Don't spread
			<DeclarationLink name="FUZ_UI_LABELS_EN" /> under a partial translation, which hides exactly
			that.
		</p>
	</TomeSection>

	<TomeSection>
		<TomeSectionHeader text="The shape" />
		<p>
			Every label is a function, the shape message tools compile to. One with no value in it takes
			nothing (<code>close()</code>); one with values takes one object of named values
			(<code>{'select_option({option})'}</code>). A message with the same key and placeholder names
			satisfies the type as it is, and a label destructured or passed around still reads the current
			locale when called.
		</p>
		<p>
			Where a label has a bare form and a variant carrying more, the variant is the bare key
			suffixed by what it adds (<code>contextmenu_error</code>,
			<code>contextmenu_error_message</code>). fuz_app's components read their own
			<code>fuz_app_labels_context</code>, whose keys are disjoint from these, so one flat set of
			messages can serve both. The docs system's labels are prefixed <code>docs_</code> for its
			chrome and <code>api_</code> for its API pages.
		</p>
		<p>
			A label whose value renders as markup, a link or code, is called with a marker in its place:
			<DeclarationLink name="split_label" /> returns the text around the markers and each slot by
			name, in the order the language puts them, and <DeclarationLink name="SplitLabel" /> renders
			them, taking each slot's markup as a snippet.
		</p>
		<p>
			A label a single usage needs differently stays a prop: <code>AppShell</code>'s
			<code>sidebar_label</code> defaults to the labels' <code>sidebar</code>.
		</p>
	</TomeSection>
</TomeContent>
