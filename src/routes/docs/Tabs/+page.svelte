<script lang="ts">
	import { resolve } from '$app/paths';
	import Code from '@fuzdev/fuz_code/Code.svelte';

	import DeclarationLink from '#lib/DeclarationLink.svelte';
	import Tab from '#lib/Tab.svelte';
	import Tabs from '#lib/Tabs.svelte';
	import TomeContent from '#lib/TomeContent.svelte';
	import TomeSection from '#lib/TomeSection.svelte';
	import TomeSectionHeader from '#lib/TomeSectionHeader.svelte';
	import { tome_get_by_slug, tome_to_pathname } from '#lib/tome.ts';

	const TOME_SLUG = 'Tabs';
	const tome = tome_get_by_slug(TOME_SLUG);

	const slugs = [
		'Alert',
		'AppShell',
		'Breadcrumb',
		'Card',
		'Contextmenu',
		'Details',
		'Dialog',
		'PendingButton',
		'Popover',
		'Sparkline',
		'SwapButton',
		'Tabs',
		'Teleport',
		'Tooltip'
	];

	const opened_initial = ['Card', 'Dialog', TOME_SLUG];
	let opened = $state.raw(opened_initial);
	// this page, so that the first click of a double click stays here
	let preview: string | null = $state.raw(TOME_SLUG);

	const close = (slug: string): void => {
		opened = opened.filter((s) => s !== slug);
	};
	const reopen = (): void => {
		opened = opened_initial;
		preview = TOME_SLUG;
	};
</script>

<TomeContent {tome}>
	<section>
		<p>
			<DeclarationLink name="Tabs" /> is a bar of <DeclarationLink name="Tab" /> links between
			routes, each selected while its page or a page beneath it is current. The bar is a plain
			<code>nav</code>, not ARIA tabs, which switch content in place.
		</p>
		<Code
			lang="ts"
			content={`import Tabs from '@fuzdev/fuz_ui/Tabs.svelte';
import Tab from '@fuzdev/fuz_ui/Tab.svelte';`}
		/>
		<Code
			content={`<Tabs label="docs pages">
	<Tab href={resolve('/docs')} exact>docs</Tab>
	<Tab href={resolve('/docs/Tabs')}>Tabs</Tab>
	<Tab href={resolve('/docs/Card')}>Card</Tab>
</Tabs>`}
		/>
		<Tabs label="docs pages">
			<Tab href={resolve('/docs')} exact>docs</Tab>
			<Tab href={resolve('/docs/Tabs')}>Tabs</Tab>
			<Tab href={resolve('/docs/Card')}>Card</Tab>
		</Tabs>
		<p>
			The pages of the other tabs are beneath the first tab's, so it needs <code>exact</code> to be
			selected only on its own page. To decide the selection yourself, pass <code>selected</code>.
		</p>
	</section>
	<TomeSection>
		<TomeSectionHeader text="Many tabs" />
		<p>
			The bar stays one row and scrolls sideways, an edge fades while it hides tabs, and the
			selected tab scrolls into view. A name too long for its tab is cut short, and shows whole in a
			tooltip on hover and keyboard focus.
		</p>
		<Tabs label="component pages">
			{#each slugs as slug (slug)}
				<Tab href={tome_to_pathname(slug)}>{slug}</Tab>
			{/each}
		</Tabs>
	</TomeSection>
	<TomeSection>
		<TomeSectionHeader text="Editor tabs" />
		<p>
			With <code>onclose</code>, a tab has a close button. <code>preview</code> makes the tab's text
			italic, for a tab that is replaced when something else opens. Other attributes go on the link,
			like <code>ondblclick</code> here, which makes the preview a regular tab.
		</p>
		<Code
			content={`<Tab
	{href}
	preview={slug === preview}
	ondblclick={slug === preview ? () => (preview = null) : undefined}
	onclose={() => close(slug)}
	close_label="close {slug}"
>
	{slug}
</Tab>`}
		/>
		<Tabs label="opened pages">
			{#each opened as slug (slug)}
				<Tab
					href={tome_to_pathname(slug)}
					preview={slug === preview}
					ondblclick={slug === preview ? () => (preview = null) : undefined}
					onclose={() => close(slug)}
					close_label="close {slug}"
					data-sveltekit-reset="false"
				>
					{slug}
				</Tab>
			{/each}
		</Tabs>
		<p><button type="button" onclick={reopen}>reopen the tabs</button></p>
		<p>
			The close button only calls <code>onclose</code>. Your code removes the tab, at once, after a
			confirm, or not at all. When it does, focus moves from the close button to the next tab, or to
			the one before if there's no next, unless focus has already moved elsewhere. Closing the only
			tab leaves no tab to take the focus.
		</p>
		<p>
			Navigating resets focus. If closing the selected tab also goes to another page, pass
			<code>reset: false</code> to <code>goto</code> to keep the focus. This also keeps the page's
			scroll position:
		</p>
		<Code
			lang="ts"
			content={`const close = (slug: string): void => {
	const next = to_neighbor(slug);
	remove(slug);
	if (slug !== selected) return;
	void goto(next ? tome_to_pathname(next) : resolve('/docs'), { reset: false });
};`}
		/>
		<p>
			To start the new page at its top, await a plain <code>goto</code> and then remove the tab.
		</p>
	</TomeSection>
</TomeContent>
