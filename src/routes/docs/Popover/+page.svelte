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
			<DeclarationLink name="Popover" /> is a state class whose attachments hold content against a
			trigger, close it on an outside click or Escape, and wire the ARIA between them.
			<DeclarationLink name="PopoverButton" /> composes it with a button, and
			<DeclarationLink name="ConfirmButton" /> puts a confirm step in front of an action.
		</p>
		<p>
			The content opens in the browser's top layer, so it paints over everything else and no
			scrolling or clipping ancestor cuts it off. For text about an element that shows on hover and
			focus, see <TomeLink slug="Tooltip" />.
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
			When it doesn't fit there and the other side has more room, it takes that one, and near an
			edge of the viewport it slides along its side to stay in view.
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
			<code>title</code> says what's being confirmed. It shows as a <TomeLink slug="Tooltip" /> on
			the trigger, which it names when the trigger is only an icon, and on the confirm button, after
			"confirm". Leave it out when the <code>label</code> says it all, and the confirm button uses
			the label.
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
			To build your own, attach a <DeclarationLink name="Popover" />'s <code>trigger</code> to the
			element that opens it and its <code>content</code> to the content, rendered beside the trigger
			while <code>popover.visible</code>. The attachments add the behavior: opening, placement,
			closing on an outside click or Escape, and the ARIA.
		</p>
		<p>
			The content element becomes a <code>popover="manual"</code>, so the browser's popover style
			applies to it: a border, padding, and the canvas colors. Reset what you don't set. Its
			<code>margin</code> is the gap it keeps from the trigger, and from the viewport's edges.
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
			Nothing limits the content's height, and the page doesn't scroll to it. The room it has on its
			side is published on the content element as <code>--anchor_available_height</code> and
			<code>--anchor_available_width</code>, which the surface inside inherits: give it a
			<code>max-height</code> of the first and an <code>overflow</code>. Content held to the room on
			its side takes the other side when that one has more.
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
			The placement beneath <DeclarationLink name="Popover" /> is
			<DeclarationLink name="place_at_anchor" />, an attachment for anything of your own that sits
			against another element, with no trigger and no dismissal. It shows its element in the top
			layer and holds it against the anchor on every frame, through a scroll, a resize, or a change
			of layout, and hides it once the anchor is out of view. It places as CSS anchor positioning
			does: the element's own <code>margin</code> is the space it keeps, from the anchor and from
			the viewport's edges.
		</p>
		<p>
			Here are four on one element, once with the default <code>align</code>, centered, and once
			with <code>align: 'end'</code>, which lines each up with the element's far edge, its margin in
			from it.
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
