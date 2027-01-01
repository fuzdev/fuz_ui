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
			A tooltip is a small popup of text about an element. It shows when the pointer rests on the
			element or the element has keyboard focus. It never takes focus itself, so it can't hold
			anything interactive. For content with a button or a link, use a <TomeLink slug="Popover" />.
		</p>
		<p>
			<DeclarationLink name="tooltip" /> takes a string and returns props to spread on any element.
			For formatted content, use <DeclarationLink name="TooltipState" /> with the
			<DeclarationLink name="Tooltip" /> component.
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
			The props set the text as the element's
			<MdnLink path="Web/Accessibility/ARIA/Reference/Attributes/aria-description" />, which a
			screen reader reads after the element's name, and attach the tooltip. Server-rendered HTML
			includes the text. The tooltip works on any element, but keyboard users only get it on one
			that takes focus.
		</p>
	</TomeSection>
	<TomeSection>
		<TomeSectionHeader text="Naming an icon button" />
		<p>
			An icon-only button has no text, so its tooltip is its name. Pass <code>label</code> to set
			the tooltip's text as the button's
			<MdnLink path="Web/Accessibility/ARIA/Reference/Attributes/aria-label" /> instead of its
			description. Use this instead of a <code>title</code>, whose browser tooltip only shows for a
			mouse.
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
				Resting a mouse or pen on the element shows it after half a second, or after the
				<code>delay</code> option in milliseconds.
			</li>
			<li>
				Keyboard focus shows it at once. Focus from a press doesn't, even in a text field, and
				neither does focus that returns to the element after Escape closes something, like a dialog.
			</li>
			<li>
				It stays while the pointer is on the element or the tooltip, or the element keeps its
				keyboard focus. There is no timeout. Once it hides, the pointer or the focus has to leave
				the element and return to show it again.
			</li>
			<li>
				Escape hides it without moving the pointer or the focus. If the element is in a dialog, the
				dialog stays open until the next Escape. If it's in a popover, the same Escape closes the
				popover too.
			</li>
			<li>Pressing or activating the element hides it.</li>
			<li>
				Touch doesn't show it, since a tap activates the element and a long press opens the
				<TomeLink slug="Contextmenu" />. On a touch screen only a screen reader gets the text, so
				put anything a touch user needs on the page itself.
			</li>
		</ul>
		<p>
			A disabled button can't take focus, so keyboard users never see its tooltip. To explain why a
			button is off, use <code>aria-disabled</code> instead. fuz_css styles it the same way, and the
			button stays in the tab order.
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
			<code>position</code> is the side of the element the tooltip shows on, above by default, and
			<code>align</code> lines it up along that side. If it doesn't fit there and the opposite side
			has more room, it shows on that side instead. Near an edge of the viewport it shifts to stay
			in view. It follows its element, and it's in the browser's top layer, so no ancestor's
			scrolling or overflow cuts it off.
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
			Otherwise, open the tooltip to the side. Above or below, it would cover the next row, and
			since it stays while the pointer is on it, it would block the way to that row.
		</p>
		<Code
			content={`<button type="button" class="menuitem" {...tooltip('ends every session', {position: 'right'})}>
	log out everywhere
</button>`}
		/>
		<p>
			If a menu closes when the pointer leaves it, make the menu a <code>popover</code>, with
			<DeclarationLink name="place_at_anchor" /> or <code>popover="manual"</code>. The tooltip is
			then inside the menu, so the pointer can reach it without leaving the menu. Otherwise the
			tooltip is outside the menu, and moving the pointer to it closes the menu.
		</p>
	</TomeSection>
	<TomeSection>
		<TomeSectionHeader text="Formatted content" />
		<p>
			For more than plain text, create a <DeclarationLink name="TooltipState" />, attach its
			<code>trigger</code> to the element, and render a <DeclarationLink name="Tooltip" /> with the
			content. The content can be formatted, but it can't be interactive, since the tooltip never
			takes focus.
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
			The element refers to the tooltip by
			<MdnLink path="Web/Accessibility/ARIA/Reference/Attributes/aria-describedby" />, or by
			<MdnLink path="Web/Accessibility/ARIA/Reference/Attributes/aria-labelledby" /> with
			<code>label</code>, so the <DeclarationLink name="Tooltip" /> stays in the document while
			hidden. You can render it anywhere, but if its trigger is in a dialog, render it in the same
			one. Its <code>margin</code> sets its gap from the trigger, and a class can change it. To
			control the tooltip from code, call <code>show</code> and <code>hide</code> on the state and
			read <code>visible</code>.
		</p>
	</TomeSection>
	<TomeSection>
		<TomeSectionHeader text="Text that changes" />
		<p>
			When state used in the arguments changes, Svelte evaluates the spread again, which hides a
			visible tooltip. To change the text without hiding it, pass a function. Both the element and
			the tooltip update.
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
