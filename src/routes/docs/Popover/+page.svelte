<script lang="ts">
	import Code from '@fuzdev/fuz_code/Code.svelte';
	import { wait } from '@fuzdev/fuz_util/async.ts';

	import TomeContent from '#lib/TomeContent.svelte';
	import TomeSection from '#lib/TomeSection.svelte';
	import TomeSectionHeader from '#lib/TomeSectionHeader.svelte';
	import DeclarationLink from '#lib/DeclarationLink.svelte';
	import PopoverButton from '#lib/PopoverButton.svelte';
	import ConfirmButton from '#lib/ConfirmButton.svelte';
	import { Popover } from '#lib/popover.svelte.ts';
	import { icon_checkmark } from '#lib/icons.ts';
	import type { Position, Alignment } from '#lib/position_helpers.ts';
	import { tome_get_by_slug } from '#lib/tome.ts';

	const TOME_SLUG = 'Popover';
	const tome = tome_get_by_slug(TOME_SLUG);

	const positions: Array<Position> = ['top', 'right', 'bottom', 'left', 'center', 'overlay'];
	const alignments: Array<Alignment> = ['start', 'center', 'end'];

	let position: Position = $state('bottom');
	let align: Alignment = $state('center');

	// the PopoverButton demo's own, so picking a position or alignment can open it
	const button_popover = new Popover();

	// the radios sit outside the PopoverButton's container, so a pick would
	// be an outside click that closes the popover: stop it reaching the
	// document listener, then open
	const show_on_pick = (e: MouseEvent): void => {
		e.stopPropagation();
		button_popover.show();
	};

	// layout only: never shown, so no listeners, and no trigger
	const layout_sets = (['center', 'end'] as const).map((align) => ({
		align,
		popovers: (['top', 'right', 'bottom', 'left'] as const).map(
			(position) => new Popover({ position, align, offset: 'var(--space_xs)' })
		)
	}));

	let confirmed_count = $state(0);

	let approved_count = $state(0);

	let deleting = $state(false);
	let deleted_count = $state(0);

	const delete_async = async (): Promise<void> => {
		deleting = true;
		await wait(1500); // stands in for a request
		deleted_count++;
		deleting = false;
	};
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
		<div class="pane p_md">
			<button type="button" onclick={() => popover.hide()}>close</button>
		</div>
	{/snippet}
	open
</PopoverButton>`}
		/>
		<PopoverButton>
			{#snippet popover_content(popover)}
				<div class="pane p_md">
					<button type="button" onclick={() => popover.hide()}>close</button>
				</div>
			{/snippet}
			open
		</PopoverButton>
	</TomeSection>
	<TomeSection>
		<TomeSectionHeader text="Position and align" />
		<p>
			<code>position</code> places the popover against its button, and <code>align</code> lines it
			up along that side. Both default to <DeclarationLink name="Popover" />'s: below, centered.
		</p>
		<Code
			content={`<PopoverButton position="${position}" align="${align}">
	{#snippet popover_content(popover)}
		<div class="pane p_md">
			<button type="button" onclick={() => popover.hide()}>close</button>
		</div>
	{/snippet}
	open
</PopoverButton>`}
		/>
		<fieldset class="row flex-wrap:wrap">
			<legend>position</legend>
			{#each positions as p (p)}
				<label class="box gap_xs px_xs4" class:selected={position === p}>
					<input
						type="radio"
						name="popover_position"
						value={p}
						bind:group={position}
						onclick={show_on_pick}
					/>
					{p}
				</label>
			{/each}
		</fieldset>
		<fieldset class="row flex-wrap:wrap">
			<legend>align</legend>
			{#each alignments as a (a)}
				<label class="box gap_xs px_xs4" class:selected={align === a}>
					<input
						type="radio"
						name="popover_align"
						value={a}
						bind:group={align}
						onclick={show_on_pick}
					/>
					{a}
				</label>
			{/each}
		</fieldset>
		<!-- room on every side, so each position shows -->
		<div class="display:flex justify-content:center py_xl5">
			<PopoverButton popover={button_popover} {position} {align}>
				{#snippet popover_content(popover)}
					<div class="pane p_md">
						<button type="button" onclick={() => popover.hide()}>close</button>
					</div>
				{/snippet}
				open
			</PopoverButton>
		</div>
	</TomeSection>
	<TomeSection>
		<TomeSectionHeader text="ConfirmButton" />
		<Code
			content={`<ConfirmButton
	onconfirm={() => confirmed_count++}
	title="delete the thing"
	label="delete"
/>`}
		/>
		<ConfirmButton onconfirm={() => confirmed_count++} title="delete the thing" label="delete" />
		<p>confirmed {confirmed_count} times</p>
		<p>
			For an async action, pass <code>pending</code> while it runs. The trigger is a
			<DeclarationLink name="PendingButton" />, so it keeps its size and focus and won't open again
			until the action settles.
		</p>
		<Code
			content={`<ConfirmButton
	onconfirm={delete_async}
	pending={deleting}
	title="delete the thing, slowly"
	label="delete async"
/>`}
		/>
		<ConfirmButton
			onconfirm={delete_async}
			pending={deleting}
			title="delete the thing, slowly"
			label="delete async"
		/>
		<p>deleted {deleted_count} times</p>
		<p>
			<code>icon</code> swaps the confirm button's x mark for another. The contents also take
			snippets: <code>children</code> for the trigger, <code>popover_button_content</code> for the
			confirm button, and <code>popover_content</code> for the whole popover.
		</p>
		<Code
			content={`<ConfirmButton
	onconfirm={() => approved_count++}
	icon={icon_checkmark}
	title="approve the thing"
	label="approve"
/>`}
		/>
		<ConfirmButton
			onconfirm={() => approved_count++}
			icon={icon_checkmark}
			title="approve the thing"
			label="approve"
		/>
		<p>approved {approved_count} times</p>
	</TomeSection>
	<TomeSection>
		<TomeSectionHeader text="The Popover class" />
		<p>
			To build your own, attach a <DeclarationLink name="Popover" />'s <code>content</code> to an
			element inside a positioned one, and it lays out against that element. Its
			<code>trigger</code> and <code>container</code> attachments add the behavior: opening, closing
			on an outside click or Escape, and the ARIA.
		</p>
		<p>
			Here are four on one element, once with the default <code>align</code>, centered, and once
			with <code>align: 'end'</code>, which lines each up with the element's far edge.
		</p>
		<Code
			lang="ts"
			content={`const popovers = ['top', 'right', 'bottom', 'left'].map(
	(position) => new Popover({position, align: 'end', offset: 'var(--space_xs)'})
);`}
		/>
		<Code
			content={`<div class="relative pane p_lg">
	align: end
	{#each popovers as popover}
		<div class="pane p_xs" {@attach popover.content()}>{popover.position}</div>
	{/each}
</div>`}
		/>
		<!-- side by side, with room on every side, so each position shows -->
		<div class="display:flex justify-content:space-evenly py_xl5">
			{#each layout_sets as { align, popovers } (align)}
				<div class="relative pane p_lg">
					align: {align}
					{#each popovers as popover (popover)}
						<!-- `role="none"`: shown for its layout, not a dialog -->
						<div class="pane p_xs" role="none" {@attach popover.content()}>
							{popover.position}
						</div>
					{/each}
				</div>
			{/each}
		</div>
	</TomeSection>
</TomeContent>
