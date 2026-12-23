<script lang="ts">
	import Code from '@fuzdev/fuz_code/Code.svelte';

	import TomeContent from '#lib/TomeContent.svelte';
	import TomeSection from '#lib/TomeSection.svelte';
	import TomeSectionHeader from '#lib/TomeSectionHeader.svelte';
	import TomeLink from '#lib/TomeLink.svelte';
	import DeclarationLink from '#lib/DeclarationLink.svelte';
	import MdnLink from '#lib/MdnLink.svelte';
	import Tooltip from '#lib/Tooltip.svelte';
	import Svg from '#lib/Svg.svelte';
	import { TooltipState, tooltip } from '#lib/tooltip_state.svelte.ts';
	import { icon_copy, icon_paste, icon_edit, icon_refresh, icon_download } from '#lib/icons.ts';
	import type { CardinalPosition, Alignment } from '#lib/position_helpers.ts';
	import { tome_get_by_slug } from '#lib/tome.ts';

	const TOME_SLUG = 'Tooltip';
	const tome = tome_get_by_slug(TOME_SLUG);

	const tools = [
		{ icon: icon_copy, name: 'copy' },
		{ icon: icon_paste, name: 'paste' },
		{ icon: icon_edit, name: 'edit' },
		{ icon: icon_refresh, name: 'refresh' },
		{ icon: icon_download, name: 'download' }
	];

	const positions: Array<CardinalPosition> = ['top', 'right', 'bottom', 'left'];
	const alignments: Array<Alignment> = ['start', 'center', 'end'];

	// the radios bind its settings, and a pick moves a shown tooltip
	const placed_tooltip = new TooltipState();

	const save_tooltip = new TooltipState({ position: 'right' });

	// text that changes while its tooltip shows
	let seconds = $state(0);
	$effect(() => {
		const interval = setInterval(() => seconds++, 1000);
		return () => clearInterval(interval);
	});
</script>

<TomeContent {tome}>
	<section>
		<p>
			A tooltip is a small popup of text about an element. It shows while the pointer rests on the
			element or the keyboard's focus is on it, and it never takes focus, so it holds text and
			nothing to interact with. For content with a button or a link, use a
			<TomeLink slug="Popover" />.
		</p>
		<p>
			<DeclarationLink name="tooltip" /> gives any element a tooltip from a string, as props to
			spread on it. Beneath it are <DeclarationLink name="TooltipState" />, which you can hold
			yourself, and the <DeclarationLink name="Tooltip" /> component, its surface.
		</p>
		<Code lang="ts" content={`import {tooltip} from '@fuzdev/fuz_ui/tooltip_state.svelte.ts';`} />
	</section>
	<TomeSection>
		<TomeSectionHeader text="The tooltip props" />
		<p>Hover the button, or move to it with Tab.</p>
		<Code
			content={`<button type="button" {...tooltip('saves the draft to this browser')}>
	save
</button>`}
		/>
		<button type="button" {...tooltip('saves the draft to this browser')}>save</button>
		<p>
			The props carry the text as the element's
			<MdnLink path="Web/Accessibility/ARIA/Reference/Attributes/aria-description" />, which a
			screen reader reads after the element's name, and the attachment that shows it. The text is in
			the markup, so a server render has it. The tooltip works on any element, though only one that
			takes focus offers its tooltip to the keyboard.
		</p>
	</TomeSection>
	<TomeSection>
		<TomeSectionHeader text="Naming an icon button" />
		<p>
			An icon-only button has no text, so its tooltip is its name. Pass <code>label</code>, and the
			text becomes the button's
			<MdnLink path="Web/Accessibility/ARIA/Reference/Attributes/aria-label" /> where otherwise it
			would only describe it. It takes the place of a <code>title</code>, which shows the browser's
			own tooltip, and only to a mouse.
		</p>
		<Code
			content={`<button type="button" class="icon_button plain" {...tooltip('copy', {label: true})}>
	<Svg data={icon_copy} />
</button>`}
		/>
		<div class="row gap_xs">
			{#each tools as tool (tool.name)}
				<button type="button" class="icon_button plain" {...tooltip(tool.name, { label: true })}>
					<Svg data={tool.icon} />
				</button>
			{/each}
		</div>
		<p>
			Only one tooltip shows at a time, and once one has shown, the next shows without the delay, so
			the pointer can run along a row of them.
		</p>
	</TomeSection>
	<TomeSection>
		<TomeSectionHeader text="When it shows and hides" />
		<ul>
			<li>
				A mouse or pen resting on the element shows it after a delay, <code>delay</code> in the
				options, half a second unless set.
			</li>
			<li>
				Focus from the keyboard shows it at once. Focus from a press shows none, a text field's
				included, and neither does focus an Escape hands back, as when a dialog closes.
			</li>
			<li>
				It stays for as long as the pointer is on the element or on the tooltip itself, or the
				element keeps the focus that shows it. There is no timeout. Once it hides, that focus no
				longer counts.
			</li>
			<li>
				Escape hides it without moving the pointer or the focus. A dialog it sits in stays open for
				the next Escape, and a popover closes along with it.
			</li>
			<li>Pressing or activating the element hides it.</li>
			<li>
				A touch shows none. A tap acts on the element, and a long press belongs to the
				<TomeLink slug="Contextmenu" />, so on a touch screen the tooltip's text reaches only a
				screen reader. Keep anything a touch user needs on the page itself.
			</li>
		</ul>
		<p>
			A disabled button takes no focus, so the keyboard never reaches its tooltip. For a tooltip
			that says why a button is off, use <code>aria-disabled</code>, which fuz_css styles the same
			way and leaves in the tab order.
		</p>
		<Code
			content={`<button type="button" aria-disabled="true" {...tooltip('nothing to delete yet')}>
	delete
</button>`}
		/>
		<button type="button" aria-disabled="true" {...tooltip('nothing to delete yet')}>delete</button>
	</TomeSection>
	<TomeSection>
		<TomeSectionHeader text="Position and align" />
		<p>
			<code>position</code> is the side of the element the tooltip sits on, above unless set, and
			<code>align</code> lines it up along that side. When it doesn't fit there and the other side
			has more room, it takes that one, and near an edge it slides along its side to stay in view.
			It sits in the browser's top layer, so no scrolling or clipping ancestor cuts it off, and it
			follows its element.
		</p>
		<Code
			content={`<button type="button" {...tooltip('a tooltip', {position: '${placed_tooltip.position}', align: '${placed_tooltip.align}'})}>
	hover or focus
</button>`}
		/>
		<fieldset class="row flex-wrap:wrap">
			<legend>position</legend>
			{#each positions as p (p)}
				<label class="box gap_xs px_xs4" class:selected={placed_tooltip.position === p}>
					<input
						type="radio"
						name="tooltip_position"
						value={p}
						bind:group={placed_tooltip.position}
						onchange={() => placed_tooltip.show()}
					/>
					{p}
				</label>
			{/each}
		</fieldset>
		<fieldset class="row flex-wrap:wrap">
			<legend>align</legend>
			{#each alignments as a (a)}
				<label class="box gap_xs px_xs4" class:selected={placed_tooltip.align === a}>
					<input
						type="radio"
						name="tooltip_align"
						value={a}
						bind:group={placed_tooltip.align}
						onchange={() => placed_tooltip.show()}
					/>
					{a}
				</label>
			{/each}
		</fieldset>
		<!-- room on every side, so each position shows -->
		<div class="display:flex justify-content:center py_xl3">
			<button type="button" {@attach placed_tooltip.trigger}>hover or focus</button>
			<Tooltip tooltip={placed_tooltip} text="a tooltip that is wider than its button" />
		</div>
	</TomeSection>
	<TomeSection>
		<TomeSectionHeader text="In a menu" />
		<p>
			If the text matters, write it in the menu's row, where a touch user sees it too. A tooltip
			that repeats the row's own text adds nothing, so leave it out.
		</p>
		<p>
			For the rest, open the tooltip to the side. Above or below, it covers the next row, and it
			stays while the pointer is on it, so it blocks the way there.
		</p>
		<Code
			content={`<button type="button" class="menuitem" {...tooltip('ends every session', {position: 'right'})}>
	log out everywhere
</button>`}
		/>
		<p>
			A menu that closes when the pointer leaves it should be a <code>popover</code>, opened with
			<DeclarationLink name="place_at_anchor" /> or as <code>popover="manual"</code>. The tooltip
			then mounts inside the menu, and the pointer can reach it without leaving. Anywhere else it
			mounts in the document's body, and reaching it closes the menu.
		</p>
	</TomeSection>
	<TomeSection>
		<TomeSectionHeader text="Formatted content" />
		<p>
			For more than a string, hold a <DeclarationLink name="TooltipState" />, attach its
			<code>trigger</code> to the element, and render a <DeclarationLink name="Tooltip" /> with the
			content. Formatting is fine. Anything to click or focus is not, since the tooltip never takes
			focus.
		</p>
		<Code
			lang="ts"
			content={`import {TooltipState} from '@fuzdev/fuz_ui/tooltip_state.svelte.ts';
import Tooltip from '@fuzdev/fuz_ui/Tooltip.svelte';

const save_tooltip = new TooltipState({position: 'right'});`}
		/>
		<Code
			content={`<button type="button" {@attach save_tooltip.trigger}>save</button>
<Tooltip tooltip={save_tooltip}>
	save the draft <kbd>ctrl</kbd> <kbd>s</kbd>
</Tooltip>`}
		/>
		<button type="button" {@attach save_tooltip.trigger}>save</button>
		<Tooltip tooltip={save_tooltip}>
			save the draft <kbd>ctrl</kbd> <kbd>s</kbd>
		</Tooltip>
		<p>
			Here the element references the content, through
			<MdnLink path="Web/Accessibility/ARIA/Reference/Attributes/aria-describedby" />, or
			<MdnLink path="Web/Accessibility/ARIA/Reference/Attributes/aria-labelledby" /> with
			<code>label</code>, so the <DeclarationLink name="Tooltip" /> stays in the document while
			hidden. It sits against the trigger wherever it renders: render it inside the same dialog as
			its trigger, when there is one. Its <code>margin</code> is its gap from the trigger, which a
			class changes. The state also has <code>show</code> and <code>hide</code>, and
			<code>visible</code> to read.
		</p>
	</TomeSection>
	<TomeSection>
		<TomeSectionHeader text="Text that changes" />
		<p>
			The spread is evaluated again when state its arguments read changes, which hides a tooltip
			that is showing. Pass the text as a function to change it in place, on the element and in the
			tooltip.
		</p>
		<Code
			content={`<button type="button" {...tooltip(() => \`on this page for \${seconds} seconds\`)}>
	how long?
</button>`}
		/>
		<button type="button" {...tooltip(() => `on this page for ${seconds} seconds`)}>
			how long?
		</button>
	</TomeSection>
</TomeContent>
