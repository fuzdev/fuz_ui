<script lang="ts">
	import Code from '@fuzdev/fuz_code/Code.svelte';

	import { tome_get_by_slug } from '#lib/tome.ts';
	import TomeContent from '#lib/TomeContent.svelte';
	import TomeSection from '#lib/TomeSection.svelte';
	import TomeSectionHeader from '#lib/TomeSectionHeader.svelte';
	import ModuleLink from '#lib/ModuleLink.svelte';
	import DeclarationLink from '#lib/DeclarationLink.svelte';
	import TextsDemo from './TextsDemo.svelte';

	const TOME_SLUG = 'texts';
	const tome = tome_get_by_slug(TOME_SLUG);
</script>

<TomeContent {tome}>
	<section>
		<p>
			The text fuz_ui's components show or announce on their own (control titles, accessible names,
			option names, messages to screen readers, the docs' browser titles) comes from
			<DeclarationLink name="FuzUiTexts" /> in <ModuleLink module_path="fuz_ui_texts.ts" />, English
			by default. An app in another language sets <DeclarationLink name="fuz_ui_texts_context" />
			once, at its root.
		</p>
		<TextsDemo />
	</section>

	<TomeSection>
		<TomeSectionHeader text="Setting the texts" />
		<p>
			The English is data, <DeclarationLink name="FUZ_UI_TEXT_SET" />, declared with fuz_util's
			<code>define_texts</code>. An app adds its languages to it with the <code>extend_texts</code>
			of fuz_util's <code>create_text_definers</code>, reads the result with
			<code>create_texts</code> in its own locale, and sets it once at its root:
		</p>
		<Code
			lang="ts"
			content={`import {create_text_definers, create_texts} from '@fuzdev/fuz_util/texts.ts';
import {FUZ_UI_TEXT_SET, fuz_ui_texts_context} from '@fuzdev/fuz_ui/fuz_ui_texts.ts';

// the app's languages, named once
const {extend_texts} = create_text_definers<'es'>();

const FUZ_UI_TEXT_SET_TRANSLATED = extend_texts(FUZ_UI_TEXT_SET, {
	close: {es: 'cerrar'},
	edit_theme: {es: 'editar {theme}'},
	hue: null, // not translated yet: reads as the English
	// ...every key
});

// the root layout
const texts = create_texts(FUZ_UI_TEXT_SET_TRANSLATED, () => text_context);
fuz_ui_texts_context.set(() => texts);`}
		/>
		<p>
			The context holds a getter and each text reads the context it was created with when called, so
			a text context that follows the app's locale swaps every text in place when the locale
			changes.
		</p>
		<p>
			Every key is required, <code>null</code> for a text not yet translated: a text fuz_ui adds is
			a type error where an app translates, rather than English left silently on its pages.
		</p>
	</TomeSection>

	<TomeSection>
		<TomeSectionHeader text="The shape" />
		<p>
			Every text is a function. One with no value in it takes nothing (<code>close()</code>); one
			with values takes one object of named values (<code>{'edit_theme({theme})'}</code>), and a
			plural takes its <code>count</code>. A text destructured or passed around still reads the
			current locale when called.
		</p>
		<p>
			Where a text has a bare form and a variant carrying more, the variant is the bare key suffixed
			by what it adds (<code>contextmenu_error</code>, <code>contextmenu_error_message</code>).
			fuz_app's components read their own texts, whose keys are disjoint from these. The docs
			system's texts are prefixed <code>docs_</code> for its chrome, except <code>primary_nav</code>
			and <code>secondary_nav</code>, and <code>api_</code> for its API pages.
		</p>
		<p>
			A text whose value renders as markup, a link or code, is called with a marker in its place:
			fuz_util's <code>split_text</code> returns the text around the markers and each slot by name,
			in the order the language puts them, and <DeclarationLink name="SplitText" /> renders them,
			taking each slot's markup as a snippet.
		</p>
		<p>
			Wording a single usage needs differently stays a prop: <code>AppShell</code>'s
			<code>sidebar_label</code> defaults to the texts' <code>sidebar</code>.
		</p>
	</TomeSection>
</TomeContent>
