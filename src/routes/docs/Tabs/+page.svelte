<script lang="ts">
	import { tick } from 'svelte';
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

	let editor_el: HTMLElement | undefined = $state.raw();
	let reopen_el: HTMLElement | undefined = $state.raw();

	const close = async (slug: string): Promise<void> => {
		const index = opened.indexOf(slug);
		opened = opened.filter((s) => s !== slug);
		await tick();
		// the closed tab took the focus along, so it goes to the tab now in its place
		const links = editor_el?.querySelectorAll<HTMLElement>('nav a');
		(links?.[Math.min(index, links.length - 1)] ?? reopen_el)?.focus();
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
			selected tab scrolls into view.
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
			the <code>ondblclick</code> that keeps the preview here. Closing a tab here moves the focus to
			the one that takes its place.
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
		<div bind:this={editor_el}>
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
			<button type="button" bind:this={reopen_el} onclick={reopen}>reopen the tabs</button>
		</div>
	</TomeSection>
</TomeContent>
