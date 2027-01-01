<script lang="ts">
	import Code from '@fuzdev/fuz_code/Code.svelte';

	import MdnLink from '#lib/MdnLink.svelte';
	import TomeSectionHeader from '#lib/TomeSectionHeader.svelte';
	import TomeSection from '#lib/TomeSection.svelte';
	import DeclarationLink from '#lib/DeclarationLink.svelte';
	import Contextmenu from '#lib/Contextmenu.svelte';
	import ContextmenuEntry from '#lib/ContextmenuEntry.svelte';
	import Details from '#lib/Details.svelte';
	import RootComponentSelector from './RootComponentSelector.svelte';
	import { selected_contextmenu_root_component_context } from './selected_root_component.svelte.ts';

	/* eslint-disable no-alert */

	const selected = selected_contextmenu_root_component_context.get();
	const ContextmenuRootComponent = $derived(selected.component);
	const root_component_name = $derived(selected.name);
</script>

<TomeSection>
	<TomeSectionHeader text="Introduction" />
	<p>
		Fuz provides a customizable contextmenu that replaces the system contextmenu with actions from
		your app, as Google Docs and Discord do. This breaks some user expectations, and iOS Safari
		needs a workaround. Both are covered below. See also the
		<MdnLink path="Web/API/Element/contextmenu_event" /> docs and
		<a href="https://www.w3.org/TR/uievents/#event-type-contextmenu">w3 spec</a>.
	</p>
	<p>
		When you rightclick inside a <DeclarationLink name="ContextmenuRoot" />, or longpress on touch
		devices, it searches the DOM tree for behaviors defined with
		<DeclarationLink name="Contextmenu" /> starting from the target element up to the root. If any
		behaviors are found, the Fuz contextmenu opens, showing all contextually available actions. If
		no behaviors are found, the default system contextmenu opens.
	</p>
	<p>
		Here's a <code>{root_component_name}</code> with a <DeclarationLink name="Contextmenu" /> inside
		another <DeclarationLink name="Contextmenu" />:
	</p>
	<ContextmenuRootComponent scoped>
		<Contextmenu>
			{#snippet entries()}
				<ContextmenuEntry run={() => alert('alert A')}>alert A</ContextmenuEntry>
			{/snippet}
			<div class="panel p_md mb_lg">
				<p>alert A -- rightclick or longpress here to open the contextmenu</p>
				<Contextmenu>
					{#snippet entries()}
						<ContextmenuEntry run={() => alert('alert B')}>alert B</ContextmenuEntry>
					{/snippet}
					<p class="panel p_md">alert B -- also inherits A</p>
				</Contextmenu>
			</div>
		</Contextmenu>
	</ContextmenuRootComponent>
	<Details>
		{#snippet summary()}
			view code
		{/snippet}
		<Code
			content={`<${root_component_name}>
	<Contextmenu>
		{#snippet entries()}
			<ContextmenuEntry run={() => alert('alert A')}>
				alert A
			</ContextmenuEntry>
		{/snippet}
		<div class="panel p_md mb_lg">
			<p>alert A -- rightclick or longpress here to open the contextmenu</p>
			<Contextmenu>
				{#snippet entries()}
					<ContextmenuEntry run={() => alert('alert B')}>
						alert B
					</ContextmenuEntry>
				{/snippet}
				<p class="panel p_md">
					alert B -- also inherits A
				</p>
			</Contextmenu>
		</div>
	</Contextmenu>
</${root_component_name}>`}
		/>
	</Details>
	<p>
		The menu shows the actions of the element you click and of all its ancestors, so users don't
		need to find the right parent element for an action. The cost is a longer menu. To leave out an
		ancestor's actions, don't nest the <DeclarationLink name="Contextmenu" /> components. Submenus
		help organize a long menu.
	</p>
	<h4>Mouse and keyboard:</h4>
	<ul>
		<li>
			rightclick opens the Fuz contextmenu and not the system contextmenu (minus current exceptions
			for input/textarea/contenteditable)
		</li>
		<li>holding Shift opens the system contextmenu, bypassing the Fuz contextmenu</li>
		<li>
			focus moves to the menu when it opens, or to its first item if a key opened it, and returns
			when the menu closes, unless the focus has already moved elsewhere
		</li>
		<li>the up and down arrows move between items, and Home and End go to the first and last</li>
		<li>
			a submenu opens when its item is selected, the right arrow moves into it, and the left arrow
			or Escape closes it
		</li>
		<li>Enter or Space activates an item</li>
		<li>Tab closes the menu from anywhere, and so does Escape in the top menu</li>
		<li>
			see also the W3C
			<a href="https://www.w3.org/WAI/ARIA/apg/patterns/menubar/">APG menu and menubar pattern</a>
		</li>
	</ul>
	<h4>Touch devices:</h4>
	<ul>
		<li>
			longpress opens the Fuz contextmenu and not the system contextmenu (minus current exceptions
			for input/textarea/contenteditable)
		</li>
		<li>
			tap-then-longpress opens the system contextmenu or performs other default behavior like
			selecting text, bypassing the Fuz contextmenu
		</li>
		<li>
			tap-then-longpress can't work for clickable elements like links; longpress on the first
			contextmenu entry for those cases (double-longpress)
		</li>
	</ul>
	<h4>All devices:</h4>
	<ul>
		<li>
			opening the contextmenu on the contextmenu itself shows the system contextmenu, bypassing the
			Fuz contextmenu
		</li>
		<li>
			opening the contextmenu attempts haptic feedback with
			<MdnLink path="Web/API/Navigator/vibrate">
				<code>navigator.vibrate</code>
			</MdnLink>
		</li>
	</ul>
	<RootComponentSelector />
</TomeSection>
