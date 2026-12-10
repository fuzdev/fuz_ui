<script lang="ts">
	import Code from '@fuzdev/fuz_code/Code.svelte';

	import TomeContent from '#lib/TomeContent.svelte';
	import TomeSection from '#lib/TomeSection.svelte';
	import TomeSectionHeader from '#lib/TomeSectionHeader.svelte';
	import DeclarationLink from '#lib/DeclarationLink.svelte';
	import PopoverButton from '#lib/PopoverButton.svelte';
	import ConfirmButton from '#lib/ConfirmButton.svelte';
	import { Popover } from '#lib/popover.svelte.ts';
	import { tome_get_by_slug } from '#lib/tome.ts';

	const TOME_SLUG = 'Popover';
	const tome = tome_get_by_slug(TOME_SLUG);

	const popover = new Popover({ position: 'right', align: 'start', offset: 'var(--space_xs)' });

	let confirmed_count = $state(0);
	let pending = $state(false);
</script>

<TomeContent {tome}>
	<section>
		<p>
			<DeclarationLink name="Popover" /> is a state class whose attachments position content beside
			a trigger, close it on an outside click or Escape, and wire the ARIA between them.
			<DeclarationLink name="PopoverButton" /> composes it with a button, and
			<DeclarationLink name="ConfirmButton" /> puts a confirm step in front of an action.
		</p>
	</section>
	<TomeSection>
		<TomeSectionHeader text="PopoverButton" />
		<Code
			content={`<PopoverButton>
	{#snippet popover_content(popover)}
		<div class="panel p_md">
			<button type="button" onclick={() => popover.hide()}>close</button>
		</div>
	{/snippet}
	open
</PopoverButton>`}
		/>
		<PopoverButton>
			{#snippet popover_content(popover)}
				<div class="panel p_md">
					<button type="button" onclick={() => popover.hide()}>close</button>
				</div>
			{/snippet}
			open
		</PopoverButton>
	</TomeSection>
	<TomeSection>
		<TomeSectionHeader text="ConfirmButton" />
		<p>
			While <code>pending</code> the trigger is a <DeclarationLink name="PendingButton" />'s: it
			keeps its size and focus and won't open.
		</p>
		<Code
			content={`<ConfirmButton
	onconfirm={() => confirmed_count++}
	title="delete the thing"
	label="delete"
	{pending}
/>`}
		/>
		<div class="display:flex gap_sm align-items:center">
			<button type="button" onclick={() => (pending = !pending)}>toggle pending</button>
			<ConfirmButton
				onconfirm={() => confirmed_count++}
				title="delete the thing"
				label="delete"
				{pending}
			/>
		</div>
		<p>confirmed {confirmed_count} times</p>
	</TomeSection>
	<TomeSection>
		<TomeSectionHeader text="The Popover class" />
		<Code
			lang="ts"
			content={`const popover = new Popover({position: 'right', align: 'start', offset: 'var(--space_xs)'});`}
		/>
		<Code
			content={`<div class="relative" {@attach popover.container}>
	<button type="button" {@attach popover.trigger()}>toggle</button>
	{#if popover.visible}
		<div class="panel p_md" {@attach popover.content()}>positioned content</div>
	{/if}
</div>`}
		/>
		<div class="relative display:inline-block" {@attach popover.container}>
			<button type="button" {@attach popover.trigger()}>toggle</button>
			{#if popover.visible}
				<div class="panel p_md" {@attach popover.content()}>positioned content</div>
			{/if}
		</div>
	</TomeSection>
</TomeContent>
