<!--
@component

The docs layout: a primary nav with the breadcrumb, the tome menu in an `AppShell` sidebar,
the page, and on wide screens a column of the page's links and related docs. It needs
`site_context` and `library_context`.

At or below 800px (`SIDEBAR_NARROW_QUERY_DEFAULT`), the menu is an overlay that a button in
the primary nav opens. At or below 1000px the page links move from their column into the
sidebar, under the menu. Both are CSS, so the server renders the right layout for any width.

It sets the browser's title with the `docs_tome_title` text on a tome's page and those below
it, and with `docs_title` on every other. The page's own `<title>` wins over it, and it wins
over the `<title>` of the layout it's in. Svelte doesn't bring that one back when `Docs`
unmounts, so give each page outside the docs its own.

Inside an outer `AppShell`, `Docs` renders only the page and its column of links, so
`layout`, `primary_nav`, `secondary_nav_header`, and `secondary_nav_footer` do nothing. The
outer layout then:

- must render a `DocsMenu` of the same `tomes` in its sidebar, or there's no menu
- can keep the page links at or below 1000px by rendering a `DocsPageLinks` in its sidebar
  and setting `docs_links_context` above both
- shouldn't wrap `Docs` in a `<main>`, since `Docs` renders one

To override a `@cssprop` below that `Docs` sets itself, use a selector more specific than
`.docs-shell.app-shell`, or than `.docs.nested` with its scoping class inside an outer
`AppShell`.

@cssprop --docs_content_max_width - maximum width of the page, padding included; `Docs` sets
it, and the centered menu follows it
@cssprop --docs_content_padding - side and bottom padding of the page; `Docs` sets it, smaller
at or below 1000px
@cssprop --docs_sticky_top - where the column of links sticks. `Docs` sets it to clear its own
primary nav. Inside an outer `AppShell` it's `0px` unless you set it, to clear an outer header
-->
<script module lang="ts">
	/**
	 * Must equal `--docs_tertiary_width` in the styles, or the page isn't centered in the
	 * viewport, where the centered menu expects it.
	 */
	const DOCS_SIDEBAR_WIDTH = '240px';
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import { DEV } from 'esm-env';
	import { page } from '$app/state';

	import AppShell from './AppShell.svelte';
	import Breadcrumb from './Breadcrumb.svelte';
	import { tome_to_pathname, tome_to_title, tomes_context, type Tome } from './tome.ts';
	import DocsPrimaryNav from './DocsPrimaryNav.svelte';
	import DocsSecondaryNav from './DocsSecondaryNav.svelte';
	import DocsTertiaryNav from './DocsTertiaryNav.svelte';
	import DocsFooter from './DocsFooter.svelte';
	import { library_context } from './library.svelte.ts';
	import { href_contains_current_page } from './page_helpers.ts';
	import { site_context } from './site.svelte.ts';
	import { FUZ_DEV_URL } from './constants.ts';
	import { DocsLinks, docs_links_context } from './docs_helpers.svelte.ts';
	import { SidebarState, sidebar_state_context } from './sidebar_state.svelte.ts';
	import { fuz_ui_texts_context } from './fuz_ui_texts.ts';

	const {
		tomes,
		layout = 'centered',
		primary_nav,
		secondary_nav_header,
		secondary_nav_footer,
		footer,
		children
	}: {
		tomes: Array<Tome>;
		/**
		 * Where the tome menu sits on screens wider than the content and its columns:
		 * `'centered'` against the centered page, `'flush'` at the viewport's left edge.
		 * Does nothing inside an outer `AppShell`.
		 * @default 'centered'
		 */
		layout?: 'centered' | 'flush';
		/**
		 * Rendered in the primary nav after the breadcrumb, at its end, e.g. links to the
		 * site's other sections.
		 */
		primary_nav?: Snippet;
		/** Rendered above the tome menu in the sidebar, e.g. links to the site's other sections. */
		secondary_nav_header?: Snippet;
		/** Rendered below the tome menu in the sidebar. */
		secondary_nav_footer?: Snippet;
		/**
		 * Replaces the default footer, a `DocsFooter` with the site's repo and a link to
		 * fuz.dev, e.g. for a site that isn't part of the Fuz stack.
		 */
		footer?: Snippet;
		children: Snippet;
	} = $props();

	const get_texts = fuz_ui_texts_context.get();
	const texts = $derived(get_texts());

	const site = site_context.get('`Docs` requires `site_context`; set it in your root layout');

	const get_library = library_context.get(
		'`Docs` requires `library_context`; set it in your docs layout'
	);

	// one in a page of another `Docs`, like a demo, leaves the browser's title to that one
	const sets_title = tomes_context.get_maybe() === undefined;

	// TODO this API is messy, inconsistent usage of props/context
	const tomes_by_slug = $derived(new Map(tomes.map((t) => [t.slug, t])));
	tomes_context.set(() => tomes_by_slug);

	// an outer one lets a site's own sidebar render the page links
	const docs_links = docs_links_context.get_maybe() ?? docs_links_context.set(new DocsLinks());

	const title = $derived.by((): string => {
		const package_name = get_library().name;
		const tome = tomes.find((t) =>
			href_contains_current_page(tome_to_pathname(t, docs_links.root_path), page.url)
		);
		return tome
			? texts.docs_tome_title({ tome: tome_to_title(tome), package_name })
			: texts.docs_title({ package_name });
	});

	// read before this component's own `AppShell` sets the context, so it finds only an outer one
	const nested = sidebar_state_context.get_maybe() !== undefined;

	if (DEV && nested) {
		// an effect, so a snippet passed after mount warns too
		$effect(() => {
			if (primary_nav || secondary_nav_header || secondary_nav_footer) {
				// eslint-disable-next-line no-console
				console.warn(
					'`Docs` is nested in an outer `AppShell`, so `primary_nav`, `secondary_nav_header`, and `secondary_nav_footer` do not render; put that content in the outer shell'
				);
			}
		});
	}

	const uid = $props.id();
	// named so the primary nav's menu button can carry `aria-controls`
	const sidebar_state = nested ? undefined : new SidebarState({ id: `${uid}-docs-menu` });
</script>

<svelte:head>
	{#if sets_title}
		<!-- on the same key as the page, since two pages can have the same `title` here, and the
		first one's own `<title>` would stay -->
		{#key page.url.pathname}
			<title>{title}</title>
		{/key}
	{/if}
</svelte:head>

{#snippet sidebar()}
	<DocsSecondaryNav {tomes} header={secondary_nav_header} footer={secondary_nav_footer} />
	<div class="tertiary-in-sidebar">
		<DocsTertiaryNav {tomes} {tomes_by_slug} />
	</div>
{/snippet}

{#snippet content()}
	<div class={['docs', { nested }]}>
		{#if sidebar_state}
			<DocsPrimaryNav>
				{#if primary_nav}
					<div class="primary-nav-end">
						{@render primary_nav()}
					</div>
				{/if}
				<div class="nav-menu-toggle">
					<button
						class="plain"
						type="button"
						aria-expanded={sidebar_state.show_narrow}
						aria-controls={sidebar_state.id}
						onclick={() => sidebar_state.toggle()}
					>
						{texts.docs_menu_toggle()}
					</button>
				</div>
			</DocsPrimaryNav>
		{/if}
		<div class="columns">
			<main>
				{#key page.url.pathname}
					{@render children()}
				{/key}
				<section class="box">
					{#if footer}
						{@render footer()}
					{:else}
						<DocsFooter repo_url={site.repo_url} root_url={FUZ_DEV_URL}>
							<div class="mb_xl5">
								<Breadcrumb />
							</div>
						</DocsFooter>
					{/if}
				</section>
			</main>
			<div class="tertiary-column">
				<DocsTertiaryNav {tomes} {tomes_by_slug} />
			</div>
		</div>
	</div>
{/snippet}

{#if sidebar_state}
	<AppShell
		class={['docs-shell', { 'docs-shell-centered': layout === 'centered' }]}
		{sidebar}
		{sidebar_state}
		sidebar_width={DOCS_SIDEBAR_WIDTH}
		sidebar_label={texts.docs_menu()}
		show_toggle={false}
	>
		{@render content()}
	</AppShell>
{:else}
	{@render content()}
{/if}

<style>
	/* on the shell, not `.docs`, so its sidebar reads the same content width as
	   the page in the centered layout, and one override there moves both; nested
	   there's no shell of its own */
	.docs.nested,
	:global(.docs-shell.app-shell) {
		--docs_content_padding: var(--space_xl5);
		--docs_content_max_width: calc(var(--distance_md) + var(--docs_content_padding) * 2);
	}
	.docs {
		--docs_tertiary_width: 240px; /* matches `DOCS_SIDEBAR_WIDTH` */
		display: flex;
		flex-direction: column;
		flex: 1;
	}
	.docs:not(.nested) {
		/* the primary nav spans the sidebar's column too */
		margin-left: calc(-1 * var(--sidebar_offset, 0px));
	}
	.columns {
		flex: 1;
		display: flex;
		justify-content: center;
	}
	.docs:not(.nested) .columns {
		margin-left: var(--sidebar_offset, 0px);
	}
	main {
		position: relative;
		min-width: 0;
		flex: 1;
		max-width: var(--docs_content_max_width);
		padding: var(--docs_content_padding);
		padding-top: 0;
		background-color: var(--shade_00);
	}
	.tertiary-column {
		position: sticky;
		top: var(--docs_sticky_top, 0px);
		align-self: flex-start;
		flex-shrink: 0;
		width: var(--docs_tertiary_width);
		max-height: calc(100svh - var(--docs_sticky_top, 0px));
		padding: var(--space_md);
		overflow: auto;
		scrollbar-width: thin;
	}
	.primary-nav-end {
		display: flex;
		align-items: center;
		gap: var(--space_md);
		padding: 0 var(--space_md);
	}
	.nav-menu-toggle {
		display: none;
	}
	.nav-menu-toggle button {
		height: 100%;
		padding-left: var(--space_xl3);
		padding-right: var(--space_xl3);
		border-radius: 0;
	}
	section {
		padding: var(--space_xl2);
	}
	.tertiary-in-sidebar {
		display: none;
		padding: 0 var(--space_md);
	}

	:global(.docs-shell.app-shell) {
		--docs_primary_nav_height: 60px;
		/* below the primary nav: the wide sidebar (`AppShell` ignores it narrow) and the column */
		--sidebar_top: var(--docs_primary_nav_height);
		--docs_sticky_top: var(--docs_primary_nav_height);
		--sidebar_bg: var(--shade_10);
		background-color: var(--shade_10);
	}
	/* the menu sits against the centered page, not the viewport's edge: the
	   columns center the page in the viewport, since the links column is as wide
	   as the sidebar. The percentage resolves where it's read, the fixed
	   sidebar's `left`, so against the viewport. */
	:global(.docs-shell.app-shell.docs-shell-centered) {
		--sidebar_left: max(
			0px,
			calc((100% - var(--docs_content_max_width)) / 2 - var(--sidebar_width))
		);
	}

	/* wide, the sidebar hangs below the primary nav, so the nav stacks above it
	   to keep its scrolled shadow showing; narrow, the sidebar and its scrim
	   overlay the nav. Sync with `SIDEBAR_NARROW_QUERY_DEFAULT`. */
	@media (width > 800px) {
		.docs {
			--docs_primary_nav_z_index: calc(var(--sidebar_z_index, 200) + 1);
		}
	}

	/* the page links move from their column into the sidebar */
	@media (max-width: 1000px) {
		.docs.nested,
		:global(.docs-shell.app-shell) {
			--docs_content_padding: var(--space_xl);
		}
		.tertiary-column {
			display: none;
		}
		.tertiary-in-sidebar {
			display: block;
		}
	}
	/* sync with `SIDEBAR_NARROW_QUERY_DEFAULT`, `AppShell`'s narrow mode */
	@media (max-width: 800px) {
		.nav-menu-toggle {
			display: contents;
		}
	}
</style>
