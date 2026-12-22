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
			The first tab's page contains the others', so <code>exact</code> keeps it from being selected
			on them. When neither rule fits, <code>selected</code> overrides both.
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
			With <code>onclose</code> a tab has a close button, and <code>preview</code> makes its text
			italic, for a tab that opening something else replaces. Other attributes go on the link, like
			the <code>ondblclick</code> that keeps the preview here.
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
			<code>onclose</code> removes the tab, now, after a confirm, or not at all. When it does, the
			focus goes from the close button to the next tab, or the one before, and stays put if it has
			moved elsewhere. Closing the only tab leaves none to take it.
		</p>
		<p>
			A navigation resets the focus, so to close the selected tab and go to another page, keep it
			with <code>reset: false</code>, which keeps the page's scroll too:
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
