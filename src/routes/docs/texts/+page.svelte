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
			<DeclarationLink name="FUZ_UI_TEXT_SET" /> holds the English, declared with fuz_util's
			<code>define_texts</code>. Add your app's languages with <code>extend_texts</code>, from
			fuz_util's <code>create_text_definers</code>. Then read the result with
			<code>create_texts</code> in the app's locale, and set the context once at the root:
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
			Each text reads <code>text_context</code> when it's called, so if that follows the app's
			locale, every text on the page changes with it.
		</p>
		<p>
			Every key is required, and <code>null</code> marks a text that isn't translated yet. When
			fuz_ui adds a text, your app gets a type error instead of untranslated English on its pages.
		</p>
	</TomeSection>

	<TomeSection>
		<TomeSectionHeader text="Text functions and keys" />
		<p>
			Every text is a function. One without values takes no arguments (<code>close()</code>), one
			with values takes an object of them (<code>{'edit_theme({theme})'}</code>), and a plural takes
			its <code>count</code>. Each call reads the current locale, so you can destructure the texts
			or pass one around.
		</p>
		<p>
			When one text extends another, its key is the other's key with a suffix
			(<code>contextmenu_error</code>, <code>contextmenu_error_message</code>). Keys for the docs
			system start with <code>docs_</code>, and those for its API pages with <code>api_</code>.
			fuz_app's components have texts of their own, and no key is in both sets.
		</p>
		<p>
			Some values render as markup, like a link or code. For a text with one, pass its function to
			<DeclarationLink name="SplitText" />, with the value names as <code>slots</code> and a snippet
			that renders each slot's markup. The slots render in the order the text has them, which
			differs between languages. <DeclarationLink name="SplitText" /> uses fuz_util's
			<code>split_text</code>.
		</p>
		<p>
			To change the wording in one place, use the component's prop, like <code>AppShell</code>'s
			<code>sidebar_label</code>, which defaults to the <code>sidebar</code> text.
		</p>
	</TomeSection>
</TomeContent>
