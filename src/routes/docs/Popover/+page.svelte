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
	import { place_at_anchor } from '#lib/anchor_placement.ts';
	import TomeLink from '#lib/TomeLink.svelte';
	import { icon_checkmark } from '#lib/icons.ts';
	import type { Position, Alignment } from '#lib/position_helpers.ts';
	import { tome_get_by_slug } from '#lib/tome.ts';

	const TOME_SLUG = 'Popover';
	const tome = tome_get_by_slug(TOME_SLUG);

	const positions: Array<Position> = ['top', 'right', 'bottom', 'left', 'center', 'overlay'];
	const alignments: Array<Alignment> = ['start', 'center', 'end'];

	// the demo of `position` and `align`, a `Popover` and not a `PopoverButton`, so that picking
	// one can open it
	const picked_popover = new Popover();

	// the radios sit outside the popover and its button, so a pick would
	// be an outside click that closes the popover: stop it reaching the
	// document listener, then open
	const show_on_pick = (e: MouseEvent): void => {
		e.stopPropagation();
		picked_popover.show();
	};

	// placement alone: four elements held against one anchor, per alignment
	const placement_positions = ['top', 'right', 'bottom', 'left'] as const;
	const placement_sets: Array<{ align: Alignment; anchor: HTMLElement | undefined }> = $state([
		{ align: 'center', anchor: undefined },
		{ align: 'end', anchor: undefined }
	]);
	let show_placements = $state(true);

	const own_popover = new Popover({ position: 'right', align: 'start' });

	const long_list = Array.from({ length: 60 }, (_, i) => `item ${i + 1}`);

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
			A popover is content that opens beside the button that triggers it.
			<DeclarationLink name="PopoverButton" /> is a button with a popover, and
			<DeclarationLink name="ConfirmButton" /> asks for confirmation before it acts. Both use the
			<DeclarationLink name="Popover" /> class, whose attachments place the content, close it on an
			outside click or Escape, and set the ARIA attributes.
		</p>
		<p>
			The content opens in the browser's top layer, so it shows above the rest of the page and no
			ancestor's scrolling or overflow cuts it off. For text that shows on hover and focus, see
			<TomeLink slug="Tooltip" />.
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
			<code>position</code> is where the popover opens: on a side of the button, centered over it
			with <code>center</code>, or covering it with <code>overlay</code>. <code>align</code> lines
			it up along its side. By default it opens below the button, centered. If it doesn't fit on its
			side and the opposite side has more room, it opens there instead. Near an edge of the
			viewport, a popover on a side slides along that side to stay in view.
		</p>
		<Code
			content={`<PopoverButton position="${picked_popover.position}" align="${picked_popover.align}">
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
				<label class="box gap_xs px_xs4" class:selected={picked_popover.position === p}>
					<input
						type="radio"
						name="popover_position"
						value={p}
						bind:group={picked_popover.position}
						onclick={show_on_pick}
					/>
					{p}
				</label>
			{/each}
		</fieldset>
		<fieldset class="row flex-wrap:wrap">
			<legend>align</legend>
			{#each alignments as a (a)}
				<label class="box gap_xs px_xs4" class:selected={picked_popover.align === a}>
					<input
						type="radio"
						name="popover_align"
						value={a}
						bind:group={picked_popover.align}
						onclick={show_on_pick}
					/>
					{a}
				</label>
			{/each}
		</fieldset>
		<!-- room on every side, so each position shows -->
		<div class="display:flex justify-content:center py_xl5">
			<button type="button" {@attach picked_popover.trigger}>open</button>
			{#if picked_popover.visible}
				<!-- reset as `PopoverButton` does its own -->
				<div
					class="pane p_md margin:0 border:none overflow:visible color:inherit"
					{@attach picked_popover.content}
				>
					<button type="button" onclick={() => picked_popover.hide()}>close</button>
				</div>
			{/if}
		</div>
	</TomeSection>
	<TomeSection>
		<TomeSectionHeader text="ConfirmButton" />
		<p>
			<code>title</code> says what's being confirmed. It's the trigger's
			<TomeLink slug="Tooltip" />, and its accessible name when the trigger is only an icon. The
			confirm button's tooltip is "confirm" followed by the <code>title</code>, or by the
			<code>label</code> when there's no <code>title</code>. Leave <code>title</code> out when the
			<code>label</code> says enough.
		</p>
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
			To build your own, create a <DeclarationLink name="Popover" />. Attach its
			<code>trigger</code> to the element that opens it, and its <code>content</code> to the element
			to show. Render the content element beside the trigger, only while
			<code>popover.visible</code>. The attachments handle opening, placement, closing on an outside
			click or Escape, and the ARIA attributes.
		</p>
		<p>
			The content element gets <code>popover="manual"</code>, so the browser's default popover
			styles apply to it, including a border, padding, and system colors. Override the ones you
			don't want. Its <code>margin</code> sets its gap from the trigger and from the viewport's
			edges.
		</p>
		<Code lang="ts" content={`const popover = new Popover({position: 'right', align: 'start'});`} />
		<Code
			content={`<button type="button" {@attach popover.trigger}>open</button>
{#if popover.visible}
	<div class="own-popover pane p_md" {@attach popover.content}>
		<button type="button" onclick={() => popover.hide()}>close</button>
	</div>
{/if}

<style>
	.own-popover {
		margin: var(--space_xs);
		border: none;
		overflow: visible;
		color: inherit;
	}
</style>`}
		/>
		<button type="button" {@attach own_popover.trigger}>open</button>
		{#if own_popover.visible}
			<div class="placed pane p_md" {@attach own_popover.content}>
				<button type="button" onclick={() => own_popover.hide()}>close</button>
			</div>
		{/if}
	</TomeSection>
	<TomeSection>
		<TomeSectionHeader text="Content that outgrows the viewport" />
		<p>
			Nothing limits the content's height, and the page doesn't grow to fit it, so its far end can
			be out of reach. For content that can outgrow the viewport, set <code>max-height</code> to
			<code>--anchor_available_height</code> and add an <code>overflow</code>. The popover sets that
			property, and <code>--anchor_available_width</code>, to the room on its side, and elements
			inside inherit both. Content that fills the room on its side still moves to the opposite side
			when there's more room there.
		</p>
		<Code
			content={`<PopoverButton>
	a long list
	{#snippet popover_content()}
		<ul class="pane p_md overflow:auto" style:max-height="var(--anchor_available_height)">
			{#each items as item}<li>{item}</li>{/each}
		</ul>
	{/snippet}
</PopoverButton>`}
		/>
		<PopoverButton>
			a long list
			{#snippet popover_content()}
				<ul class="pane p_md overflow:auto" style:max-height="var(--anchor_available_height)">
					{#each long_list as item (item)}<li>{item}</li>{/each}
				</ul>
			{/snippet}
		</PopoverButton>
	</TomeSection>
	<TomeSection>
		<TomeSectionHeader text="place_at_anchor" />
		<p>
			<DeclarationLink name="Popover" /> places its content with
			<DeclarationLink name="place_at_anchor" />. Use this attachment directly to hold any element
			against another one, without a trigger or a way to close it. It shows the element in the top
			layer, follows the anchor as the page scrolls, resizes, or changes layout, and hides the
			element while the anchor is out of view. As in CSS anchor positioning, the element's
			<code>margin</code> is its gap from the anchor and from the viewport's edges.
		</p>
		<p>
			In each group here, four elements share an anchor. The first group uses the default
			<code>align</code>, <code>'center'</code>. The second group uses <code>'end'</code>, which
			lines each element up with the anchor's far edge, inset by its margin.
		</p>
		<Code
			content={`<div class="pane p_lg" bind:this={anchor}>align: end</div>
{#each ['top', 'right', 'bottom', 'left'] as position}
	<div
		class="placed pane p_xs"
		{@attach place_at_anchor(() => ({anchor, position, align: 'end'}))}
	>
		{position}
	</div>
{/each}`}
		/>
		<label class="row gap_xs">
			<input type="checkbox" bind:checked={show_placements} /> show the placements
		</label>
		<!-- side by side, with room on every side, so each position shows -->
		<div class="display:flex justify-content:space-evenly py_xl5">
			{#each placement_sets as set (set.align)}
				<div class="pane p_lg" bind:this={set.anchor}>align: {set.align}</div>
				{#if show_placements}
					{#each placement_positions as position (position)}
						<div
							class="placed pane p_xs"
							{@attach place_at_anchor(() => ({
								anchor: set.anchor,
								position,
								align: set.align
							}))}
						>
							{position}
						</div>
					{/each}
				{/if}
			{/each}
		</div>
	</TomeSection>
</TomeContent>

<style>
	/* its gap from the anchor, and the browser's `[popover]` style, undone: `pane`
		and the padding class set the rest */
	.placed {
		margin: var(--space_xs);
		border: none;
		overflow: visible;
		color: inherit;
	}
</style>
