<script lang="ts">
	import Code from '@fuzdev/fuz_code/Code.svelte';

	import CopyButton from '#lib/CopyButton.svelte';
	import DeclarationLink from '#lib/DeclarationLink.svelte';
	import PasteButton from '#lib/PasteButton.svelte';
	import TomeContent from '#lib/TomeContent.svelte';
	import TomeLink from '#lib/TomeLink.svelte';
	import TomeSection from '#lib/TomeSection.svelte';
	import TomeSectionHeader from '#lib/TomeSectionHeader.svelte';
	import { tome_get_by_slug } from '#lib/tome.ts';

	const TOME_SLUG = 'CopyButton';
	const tome = tome_get_by_slug(TOME_SLUG);

	let text = $state.raw('some text to copy');

	let pasted: string | null = $state.raw(null);
	let paste_error: string | null = $state.raw(null);
</script>

<!-- eslint-disable svelte/no-useless-mustaches -->

<TomeContent {tome}>
	<section>
		<p>
			<DeclarationLink name="CopyButton" /> copies its <code>text</code> to the clipboard. The icon
			turns into a checkmark after a copy that worked, and the button turns red after one that
			failed. Screen readers hear "copied" or "copy failed".
		</p>
		<Code lang="ts" content={`import CopyButton from '@fuzdev/fuz_ui/CopyButton.svelte';`} />
		<Code content={`<CopyButton {text} />`} />
		<div class="row gap_xs mb_flow">
			<input bind:value={text} aria-label="text to copy" />
			<CopyButton {text} />
		</div>
		<p>
			With no text to copy the button is disabled. Pass <code>allow_copying_empty_string</code> when
			an empty string is worth copying.
		</p>
	</section>
	<TomeSection>
		<TomeSectionHeader text="With a title" />
		<p>
			<code>title</code> is the button's <TomeLink slug="Tooltip">tooltip</TomeLink> and its
			accessible name. Say what is copied when the page has several:
		</p>
		<Code content={`<CopyButton {text} title="copy the example text" />`} />
		<CopyButton {text} title="copy the example text" />
	</TomeSection>
	<TomeSection>
		<TomeSectionHeader text="With custom content" />
		<p>
			<code>children</code> replace the icon and name the button, and <code>title</code> then only
			describes it. They're given <code>copied</code> and <code>failed</code>, one of which is true
			for <code>copied_display_duration</code> after a copy:
		</p>
		<Code
			content={`<CopyButton {text}>
	{#snippet children(copied, failed)}
		{copied ? 'copied!' : failed ? 'copy failed' : 'copy the text'}
	{/snippet}
</CopyButton>`}
		/>
		<CopyButton {text}>
			{#snippet children(copied, failed)}
				{copied ? 'copied!' : failed ? 'copy failed' : 'copy the text'}
			{/snippet}
		</CopyButton>
	</TomeSection>
	<TomeSection>
		<TomeSectionHeader text="PasteButton" />
		<p>
			<DeclarationLink name="PasteButton" /> reads the clipboard's text and passes it to
			<code>onclipboardtext</code>. The browser may ask the user first. If they decline, or the read
			fails, <code>onerror</code> is called. The page shows nothing unless you handle it:
		</p>
		<Code lang="ts" content={`import PasteButton from '@fuzdev/fuz_ui/PasteButton.svelte';`} />
		<Code
			content={`<PasteButton
	onclipboardtext={(t) => {
		pasted = t;
		paste_error = null;
	}}
	onerror={(error) => (paste_error = error.message)}
/>`}
		/>
		<PasteButton
			onclipboardtext={(t) => {
				pasted = t;
				paste_error = null;
			}}
			onerror={(error) => (paste_error = error.message)}
		/>
		{#if paste_error !== null}
			<p>couldn't paste: {paste_error}</p>
		{:else if pasted !== null}
			<p>pasted: <code>{pasted}</code></p>
		{/if}
	</TomeSection>
</TomeContent>
