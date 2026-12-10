<script lang="ts">
	import Code from '@fuzdev/fuz_code/Code.svelte';

	import TomeContent from '#lib/TomeContent.svelte';
	import TomeSection from '#lib/TomeSection.svelte';
	import TomeSectionHeader from '#lib/TomeSectionHeader.svelte';
	import DeclarationLink from '#lib/DeclarationLink.svelte';
	import SwapButton from '#lib/SwapButton.svelte';
	import Icon from '#lib/Icon.svelte';
	import { icon_clear, icon_restore } from '#lib/icons.ts';
	import { tome_get_by_slug } from '#lib/tome.ts';

	const TOME_SLUG = 'SwapButton';
	const tome = tome_get_by_slug(TOME_SLUG);

	let count = $state(3);
	let count_before_reset: number | null = $state(null);

	const reset = (): void => {
		count_before_reset = count;
		count = 0;
	};
	const restore = (): void => {
		if (count_before_reset === null) return;
		count = count_before_reset;
		count_before_reset = null;
	};
	const increment = (): void => {
		count++;
		count_before_reset = null;
	};

	let text = $state('some text');
	let text_cleared = $state('');
</script>

<TomeContent {tome}>
	<section>
		<p>
			<DeclarationLink name="SwapButton" /> swaps between two forms in place, like reset and
			restore. It's controlled: <code>swapped</code> comes from your state, and each form's
			<code>onclick</code> does the work, so a click changes nothing by itself.
		</p>
		<p>
			Both forms render stacked, so the button keeps the size of the larger and nothing beside it
			shifts. It stays one element, so it keeps focus, which swapping two buttons with
			<code>{'{#if}'}</code> would drop.
		</p>
		<Code lang="ts" content={`import SwapButton from '@fuzdev/fuz_ui/SwapButton.svelte';`} />
	</section>
	<TomeSection>
		<TomeSectionHeader text="Two actions" />
		<p>
			<code>swapped_attrs</code> is spread over the other props while <code>swapped</code>, so it
			can swap the handler, the title, or anything else. <code>class</code> adds to the base class
			rather than replacing it.
		</p>
		<Code
			content={`<SwapButton
	swapped={count_before_reset !== null}
	onclick={reset}
	title="reset the count to 0"
	swapped_attrs={{
		onclick: restore,
		title: 'restore the count from before the reset'
	}}
	swapped_children="restore"
	disabled={count === 0 && count_before_reset === null}
>
	reset
</SwapButton>`}
		/>
		<p>
			count: <strong>{count}</strong>
			<button type="button" onclick={increment}>+1</button>
			<SwapButton
				swapped={count_before_reset !== null}
				onclick={reset}
				title="reset the count to 0"
				swapped_attrs={{ onclick: restore, title: 'restore the count from before the reset' }}
				swapped_children="restore"
				disabled={count === 0 && count_before_reset === null}
			>
				reset
			</SwapButton>
		</p>
	</TomeSection>
	<TomeSection>
		<TomeSectionHeader text="Naming" />
		<p>
			Name each form after what a click does, and let the shown form be the button's name: the
			hidden form is out of the accessible name. For an icon, give the
			<DeclarationLink name="Icon" /> its <code>label</code>, which reaches every user, where a
			<code>title</code> doesn't reach touch or keyboard users. A <code>title</code> can still add
			detail.
		</p>
		<p>
			For a fixed label whose state is on or off, use a plain button with <code>aria-pressed</code>
			instead.
		</p>
		<Code
			content={`<SwapButton
	swapped={!text && !!text_cleared}
	onclick={() => {
		text_cleared = text;
		text = '';
	}}
	swapped_attrs={{
		onclick: () => {
			text = text_cleared;
			text_cleared = '';
		}
	}}
	disabled={!text && !text_cleared}
	class="icon-button plain"
>
	<Icon data={icon_clear} label="clear" />
	{#snippet swapped_children()}
		<Icon data={icon_restore} label="restore" />
	{/snippet}
</SwapButton>`}
		/>
		<p class="row gap_xs">
			<input bind:value={text} aria-label="some text" />
			<SwapButton
				swapped={!text && !!text_cleared}
				onclick={() => {
					text_cleared = text;
					text = '';
				}}
				swapped_attrs={{
					onclick: () => {
						text = text_cleared;
						text_cleared = '';
					}
				}}
				disabled={!text && !text_cleared}
				class="icon-button plain"
			>
				<Icon data={icon_clear} label="clear" />
				{#snippet swapped_children()}
					<Icon data={icon_restore} label="restore" />
				{/snippet}
			</SwapButton>
		</p>
	</TomeSection>
</TomeContent>
