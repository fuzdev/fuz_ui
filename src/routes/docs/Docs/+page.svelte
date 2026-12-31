<script lang="ts">
	import Code from '@fuzdev/fuz_code/Code.svelte';

	import GithubLink from '#lib/GithubLink.svelte';
	import { tome_get_by_slug } from '#lib/tome.ts';
	import TomeContent from '#lib/TomeContent.svelte';
	import DeclarationLink from '#lib/DeclarationLink.svelte';
	import TomeLink from '#lib/TomeLink.svelte';

	const TOME_SLUG = 'Docs';
	const tome = tome_get_by_slug(TOME_SLUG);
</script>

<!-- eslint-disable svelte/no-useless-mustaches -->
<!-- eslint-disable no-useless-escape -->

<TomeContent {tome}>
	<section>
		<p>
			<DeclarationLink name="Docs" /> is the top-level component behind fuz_ui's docs system, which
			is used to construct this page, and all of the other <code>/docs</code> pages in the Fuz
			stack. It has a three-column responsive layout on <DeclarationLink name="AppShell" /> with
			managed navigation and uses ordinary SvelteKit patterns: it takes an array of
			<DeclarationLink name="Tome" />s and renders the current page as <code>children</code>, so it
			lives in a <code>+layout.svelte</code> wrapping your docs routes.
		</p>
		<p>
			It requires two contexts: <code>site_context</code> (a <DeclarationLink name="SiteState" />
			for components like <TomeLink slug="Breadcrumb" />) set once at the root layout (typically the
			root, anywhere up the tree works), and <code>library_context</code> (a
			<DeclarationLink name="Library" />) set in the docs layout:
		</p>
		<Code
			lang="svelte"
			content={`<!-- src/routes/+layout.svelte -->
<script lang="ts">
  import {SiteState, site_context} from '@fuzdev/fuz_ui/site.svelte.ts';
  import pkg_json from 'virtual:pkg.json';

  site_context.set(new SiteState({pkg_json}));
<\/script>`}
		/>
		<Code
			lang="svelte"
			content={`<!-- src/routes/docs/+layout.svelte -->
<script lang="ts">
  import Docs from '@fuzdev/fuz_ui/Docs.svelte';
  import {Library, library_context} from '@fuzdev/fuz_ui/library.svelte.ts';
  import {library_json} from '#routes/library.ts';
  import {tomes} from '#routes/docs/tomes.ts';

  const {children} = $props();

  const library = new Library(library_json);
  library_context.set(() => library);
<\/script>

<Docs {tomes}>
  {@render children()}
</Docs>`}
		/>
		<p>
			<code>Docs</code> sets the browser's title on each page: the tome's title and the package's
			name on a tome's page and those below it, and "docs" and the package's name on the rest. A
			page's own <code>&lt;title></code> wins over it, and it wins over one in the layout around it.
			Svelte doesn't bring that one back when you leave the docs, so give each page outside them its
			own.
		</p>
		<p>
			On screens wider than the page and its columns, <code>layout</code> places the tome menu:
			<code>'centered'</code>, the default, sets it against the centered page, and
			<code>'flush'</code> keeps it at the viewport's left edge:
		</p>
		<Code
			lang="svelte"
			content={`<Docs {tomes} layout="flush">
  {@render children()}
</Docs>`}
		/>
		<p>
			Optional snippets add to the layout: <code>primary_nav</code> renders in the top bar after the
			breadcrumb, <code>secondary_nav_header</code> and <code>secondary_nav_footer</code> above and
			below the tome menu (in the sidebar, which overlays the page on narrow screens, where the top
			bar has little room), and <code>footer</code> replaces the default footer, which links to
			fuz.dev:
		</p>
		<Code
			lang="svelte"
			content={`<Docs {tomes}>
  {#snippet primary_nav()}
    <a href={resolve('/results')}>results</a>
  {/snippet}
  {#snippet footer()}
    <DocsFooter repo_url={site.repo_url} />
  {/snippet}
  {@render children()}
</Docs>`}
		/>
		<p>
			Inside an outer <DeclarationLink name="AppShell" /> &mdash; a site whose sidebar spans more
			than its docs &mdash; <code>Docs</code> renders no shell or top bar of its own, only the page
			and its column of page links, and the <code>primary_nav</code> and
			<code>secondary_nav_*</code> snippets don't render. The outer sidebar renders the tome menu, a
			<DeclarationLink name="DocsMenu" /> of the same tomes:
		</p>
		<Code
			lang="svelte"
			content={`<AppShell>
  {#snippet sidebar()}
    <nav aria-label="site">
      <!-- the site's other sections -->
      <DocsMenu {tomes} />
    </nav>
  {/snippet}
  <Docs {tomes}>
    {@render children()}
  </Docs>
</AppShell>`}
		/>
		<p>
			The docs are at <code>/docs</code> unless you say otherwise. For another root, set
			<code>docs_links_context</code> above <code>Docs</code>, and above any
			<DeclarationLink name="DocsMenu" /> in an outer sidebar, which otherwise links under
			<code>/docs</code>. The menus and the links to tomes follow it. Give the
			<DeclarationLink name="Library" /> its <code>api_path</code>, which the links to modules and
			declarations in the site follow:
		</p>
		<Code
			lang="svelte"
			content={`<!-- src/routes/guide/+layout.svelte -->
<script lang="ts">
  import {DocsLinks, docs_links_context} from '@fuzdev/fuz_ui/docs_helpers.svelte.ts';
  import {Library, library_context} from '@fuzdev/fuz_ui/library.svelte.ts';
  import {library_json} from '#routes/library.ts';

  docs_links_context.set(new DocsLinks('/guide'));
  const library = new Library(library_json, '/guide/api');
  library_context.set(() => library);
<\/script>

<!-- then \`Docs\` as above -->`}
		/>
		<p>
			For live and complete examples, see the docs layouts in
			<GithubLink path="fuzdev/fuz_ui/blob/main/src/routes/docs/%2Blayout.svelte">
				fuz_ui
			</GithubLink>
			or
			<GithubLink path="fuzdev/fuz_css/blob/main/src/routes/docs/%2Blayout.svelte">
				fuz_css
			</GithubLink>.
		</p>
	</section>
</TomeContent>
