<script lang="ts">
	import Code from '@fuzdev/fuz_code/Code.svelte';

	import TomeContent from '#lib/TomeContent.svelte';
	import TomeSection from '#lib/TomeSection.svelte';
	import TomeSectionHeader from '#lib/TomeSectionHeader.svelte';
	import DeclarationLink from '#lib/DeclarationLink.svelte';
	import SwapButton from '#lib/SwapButton.svelte';
	import Svg from '#lib/Svg.svelte';
	import { icon_clear, icon_restore } from '#lib/icons.ts';
	import TomeLink from '#lib/TomeLink.svelte';
	import { tome_get_by_slug } from '#lib/tome.ts';
	import { tooltip } from '#lib/tooltip_state.svelte.ts';

	const TOME_SLUG = 'SwapButton';
	const tome = tome_get_by_slug(TOME_SLUG);

	let playing = $state(false);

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
	const text_is_restorable = $derived(!text && !!text_cleared);

	const clear = (): void => {
		text_cleared = text;
		text = '';
	};
	const restore_text = (): void => {
		text = text_cleared;
		text_cleared = '';
	};
</script>

<TomeContent {tome}>
	<section>
		<p>
			<DeclarationLink name="SwapButton" /> is one button that swaps between two forms in place. It
			keeps the size of the larger form, so nothing beside it shifts, and it stays one element, so
			it keeps focus. <code>swapped</code> comes from your state; a click changes nothing by itself.
		</p>
		<Code lang="ts" content={`import SwapButton from '@fuzdev/fuz_ui/SwapButton.svelte';`} />
	</section>
	<TomeSection>
		<TomeSectionHeader text="One action" />
		<p>One <code>onclick</code> that flips your state serves both forms.</p>
		<Code
			content={`<SwapButton
	swapped={playing}
	onclick={() => (playing = !playing)}
	swapped_children="pause"
>
	play
</SwapButton>`}
		/>
		<p>
			<SwapButton swapped={playing} onclick={() => (playing = !playing)} swapped_children="pause">
				play
			</SwapButton>
		</p>
	</TomeSection>
	<TomeSection>
		<TomeSectionHeader text="Two actions" />
		<p>
			While <code>swapped</code>, each prop in <code>swapped_attrs</code> replaces the button's own
			prop of that name, like the handler or <code>disabled</code>. A <code>class</code> is added to
			the button's own instead.
		</p>
		<Code
			content={`<SwapButton
	swapped={count_before_reset !== null}
	onclick={reset}
	swapped_attrs={{onclick: restore}}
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
				swapped_attrs={{ onclick: restore }}
				swapped_children="restore"
				disabled={count === 0 && count_before_reset === null}
			>
				reset
			</SwapButton>
		</p>
	</TomeSection>
	<TomeSection>
		<TomeSectionHeader text="Icons" />
		<p>
			The shown form names the button, so name each after what a click does. For icons, name the
			shown one with a <TomeLink slug="Tooltip">tooltip</TomeLink>. For a fixed label that's on or
			off, use a plain button with <code>aria-pressed</code> instead.
		</p>
		<Code
			content={`<SwapButton
	{swapped}
	onclick={clear}
	swapped_attrs={{onclick: restore_text}}
	{...tooltip(swapped ? 'restore' : 'clear', {label: true})}
	class="icon_button plain"
>
	<Svg data={icon_clear} />
	{#snippet swapped_children()}
		<Svg data={icon_restore} />
	{/snippet}
</SwapButton>`}
		/>
		<p class="row gap_xs">
			<input bind:value={text} aria-label="some text" />
			<SwapButton
				swapped={text_is_restorable}
				onclick={clear}
				swapped_attrs={{ onclick: restore_text }}
				{...tooltip(text_is_restorable ? 'restore' : 'clear', { label: true })}
				class="icon_button plain"
			>
				<Svg data={icon_clear} />
				{#snippet swapped_children()}
					<Svg data={icon_restore} />
				{/snippet}
			</SwapButton>
		</p>
	</TomeSection>
</TomeContent>
