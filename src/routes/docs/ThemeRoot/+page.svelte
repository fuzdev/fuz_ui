<script lang="ts">
	import Code from '@fuzdev/fuz_code/Code.svelte';
	import type { Theme } from '@fuzdev/fuz_css/variable.ts';

	import TomeContent from '#lib/TomeContent.svelte';
	import Details from '#lib/Details.svelte';
	import Dialog from '#lib/Dialog.svelte';
	import DialogContent from '#lib/DialogContent.svelte';
	import { tome_get_by_slug } from '#lib/tome.ts';
	import ColorSchemeInput from '#lib/ColorSchemeInput.svelte';
	import ContrastInput from '#lib/ContrastInput.svelte';
	import TomeSectionHeader from '#lib/TomeSectionHeader.svelte';
	import TomeSection from '#lib/TomeSection.svelte';
	import ThemeForm from '#routes/ThemeForm.svelte';
	import ThemeControls from '#routes/ThemeControls.svelte';
	import MdnLink from '#lib/MdnLink.svelte';
	import DeclarationLink from '#lib/DeclarationLink.svelte';
	import { theme_state_context } from '#lib/theme_state.svelte.ts';

	const TOME_SLUG = 'ThemeRoot';

	const tome = tome_get_by_slug(TOME_SLUG);

	const get_theme_state = theme_state_context.get();
	const theme_state = $derived(get_theme_state());

	let editing_theme: null | Theme = $state.raw(null);
</script>

<!-- eslint-disable svelte/no-useless-mustaches -->

<TomeContent {tome}>
	<section class="theme">
		<p>
			Fuz provides UI components that use
			<a href="https://css.fuz.dev/docs/themes">fuz_css' theming system</a> for dark mode and custom
			themes.
		</p>
		<p>
			<DeclarationLink name="ThemeRoot" /> adds global support for both the browser's
			<MdnLink path="Web/CSS/color-scheme" /> and custom themes based on
			<a href="https://css.fuz.dev/docs/variables">fuz_css style variables</a>, which use
			<MdnLink path="Web/CSS/--*">CSS custom properties</MdnLink>.
			<DeclarationLink name="ThemeRoot" /> is a singleton component that's mounted at the top-level
			of the page:
		</p>
		<Code lang="ts" content={`import ThemeRoot from '@fuzdev/fuz_ui/ThemeRoot.svelte';`} />
		<Code content={`<!-- +layout.svelte -->\n<ThemeRoot>\n\t{@render children()}\n</ThemeRoot>`} />
		<Details>
			{#snippet summary()}Why the singleton?{/snippet}
			<aside>
				<p>Most theme usage affects the whole page, so Fuz makes that easy.</p>
				<p>
					By default <DeclarationLink name="ThemeRoot" /> syncs its settings to the global
					<code>:root</code> tag and persists to <code>localStorage</code>.
				</p>
				<p>These behaviors can be customized with its props:</p>
				<ul>
					<li><code>themes</code></li>
					<li><code>resolve_theme</code></li>
					<li><code>theme_fallback</code></li>
					<li><code>sync_color_scheme</code></li>
					<li><code>load_color_scheme</code></li>
					<li><code>save_color_scheme</code></li>
					<li><code>load_contrast</code></li>
					<li><code>save_contrast</code></li>
					<li><code>load_theme</code></li>
					<li><code>save_theme</code></li>
				</ul>
			</aside>
		</Details>
		<Details>
			{#snippet summary()}Why nested children?{/snippet}
			<aside>
				<p>
					<DeclarationLink name="ThemeRoot" /> is designed to wrap every page at the top level so it
					can provide the selected theme, color scheme, and contrast in the Svelte context via a
					<code>theme_state</code> instance. It works without children, but
					<code>theme_state_context.get()</code> will fail unless you call
					<code>theme_state_context.set()</code> yourself.
				</p>
				<p>
					This lets you call <code>theme_state_context.get()</code> to access the reactive
					<DeclarationLink name="ThemeState" /> class instance anywhere in your code. The helper
					components on this page like <DeclarationLink name="ColorSchemeInput" /> and
					<DeclarationLink name="ThemeInput" /> use it so they don't require a
					<code>theme_state</code> prop.
				</p>
				<p>
					If you don't want to wrap everything in <DeclarationLink name="ThemeRoot" /> for some
					reason, you can set a <DeclarationLink name="ThemeState" /> in context manually. It must
					be the same reference as the <DeclarationLink name="ThemeRoot" /> prop:
				</p>
				<Code
					content={'<' +
						`script>
	const theme_state = new ThemeState(...);
	theme_state_context.set(() => theme_state);
</script>
<ThemeRoot {theme_state} />
<!--
	sibling components not nested in \`ThemeRoot\`
	can now call \`theme_state_context.get()\`
-->`}
				/>
			</aside>
		</Details>
	</section>
	<TomeSection>
		<TomeSectionHeader text="Color scheme" />
		<p>
			<DeclarationLink name="ThemeRoot" /> defaults to automatic
			<MdnLink path="Web/CSS/color-scheme" /> detection with
			<MdnLink path="Web/CSS/@media/prefers-color-scheme" />, and users can also set it directly:
		</p>
		<div class="mb_lg">
			<ColorSchemeInput />
		</div>
		<Code
			lang="ts"
			content={`import ColorSchemeInput from '@fuzdev/fuz_ui/ColorSchemeInput.svelte';`}
		/>
		<Code content="<ColorSchemeInput />" />
		<p>
			To react to a pick, pass <code>onselect</code>. To keep the color scheme somewhere else, pass
			a <code>value</code>, any reactive object with a <code>color_scheme</code>:
		</p>
		<Code
			content={`<` +
				`script>
	class Preferences {
		color_scheme = $state.raw('auto');
	}
	const preferences = new Preferences();
</script>

<ColorSchemeInput
	value={preferences}
	onselect={(color_scheme) => console.log(color_scheme)}
/>`}
		/>
		<p>
			Most of the builtin themes support both dark and light color schemes, and phosphor and marquee
			are dark-only. Custom themes may support one or both color schemes.
		</p>
		<Details>
			{#snippet summary()}More about <DeclarationLink name="ColorSchemeInput" />{/snippet}
			<aside>
				<p>
					<DeclarationLink name="ColorSchemeInput" /> enables users to choose and persist the color
					scheme without boilerplate.
				</p>
				<p>
					By default, <DeclarationLink name="ColorSchemeInput" /> works with
					<DeclarationLink name="ThemeRoot" />'s <code>theme_state</code> in context to save the
					user's preference to <code>localStorage</code>. With your own <code>value</code>, saving
					and applying the choice are up to you.
				</p>
			</aside>
		</Details>
	</TomeSection>
	<TomeSection>
		<TomeSectionHeader text="Contrast" />
		<p>
			<DeclarationLink name="ContrastInput" /> sets the contrast of whichever theme is picked:
		</p>
		<div class="mb_lg">
			<ContrastInput />
		</div>
		<Code lang="ts" content={`import ContrastInput from '@fuzdev/fuz_ui/ContrastInput.svelte';`} />
		<Code content="<ContrastInput />" />
		<p>
			<code>default</code> is the theme's own contrast, and <code>high</code> composes fuz_css' high
			contrast modifier over the theme when <DeclarationLink name="ThemeRoot" /> renders it, so
			<code>theme_state.theme</code> stays the theme that was picked. A browser set to
			<MdnLink path="Web/CSS/@media/prefers-contrast" /> gets at least high contrast under either.
			<DeclarationLink name="ContrastInput" /> takes the same <code>value</code> and
			<code>onselect</code> props as <DeclarationLink name="ColorSchemeInput" />, with
			<code>contrast</code> in place of <code>color_scheme</code>.
		</p>
	</TomeSection>
	<TomeSection>
		<TomeSectionHeader text="Builtin themes" />
		<p>
			A theme is a simple JSON collection of
			<a href="https://css.fuz.dev/docs/variables">fuz_css style variables</a> that can be
			transformed into CSS that set custom properties. Each variable can have values for light
			and/or dark color schemes. In other words, "dark" isn't a theme, it's a mode that any theme
			can implement.
		</p>
		<!-- TODO explain when exported <Code code={`<ThemeInput\n\t{themes}\n\t{selected_theme}\n/>`} /> -->
		<ThemeControls onedit={(theme) => (editing_theme = theme)} />
		<p>
			These are all of the themes that ship with fuz_css. <code>default_themes</code> holds the
			first two, and this page imports each of the others when it's picked, through
			<DeclarationLink name="ThemeInput" />'s <code>select</code> prop.
		</p>
		<aside>
			⚠️ The builtin themes need a lot more work, but the proof of concept seems to work.
		</aside>
		<aside>
			⚠️ Custom themes currently pop in on page load. To see this, change from the base theme and
			refresh the page. This can be fixed using a similar strategy that we use to avoid pop-in of
			user-defined color schemes, but it's more involved.
		</aside>
	</TomeSection>
	<TomeSection>
		<TomeSectionHeader text="Theme registry" />
		<p>
			The <code>themes</code> prop is the app's theme registry, defaulting to fuz_css'
			<code>default_themes</code>. <DeclarationLink name="ThemeRoot" /> persists a registry theme by
			its name, so a returning user gets the registry's current version; any other theme persists
			whole, trimmed to its <code>name</code>, <code>summary</code>, <code>scheme</code>, and
			<code>variables</code>. Names identify registry themes, so a custom theme sharing one's name
			loads as that registry theme.
		</p>
		<Code
			content={`<ThemeRoot themes={[...default_themes, my_theme]}>
	{@render children()}
</ThemeRoot>`}
		/>
		<p>
			A theme with a single-scheme <code>scheme</code> stance, like fuz_css' dark-only
			<code>phosphor</code>, renders its one appearance in both color schemes through derived data
			that a resolver computes. Inject fuz_css' <code>resolve_theme_stance</code> as
			<code>resolve_theme</code> when the registry or <code>theme_fallback</code> holds one:
		</p>
		<Code
			content={`<` +
				`script>
	import {resolve_theme_stance} from '@fuzdev/fuz_css/theme_stance.ts';
	import {phosphor_theme} from '@fuzdev/fuz_css/themes/phosphor.ts';
	import {default_themes} from '@fuzdev/fuz_css/themes.ts';

	const themes = [...default_themes, phosphor_theme];
</script>

<ThemeRoot {themes} resolve_theme={resolve_theme_stance}>
	{@render children()}
</ThemeRoot>`}
		/>
		<p>
			Without a resolver, <DeclarationLink name="ThemeRoot" /> throws when it's created if
			<code>themes</code> or <code>theme_fallback</code> holds a stanced theme. A stanced theme that
			arrives some other way, like a user's custom theme restored from storage, logs an error and
			renders without its stance mirror instead. The resolver is injected rather than built in so
			apps without a stanced theme don't ship the mirror's data.
		</p>
	</TomeSection>
	<TomeSection>
		<TomeSectionHeader text="Example usage" />
		<p>Themes are plain CSS that can be sourced in a variety of ways.</p>
		<p>
			To use Fuz's base theme, import the CSS generated by <code>vite_plugin_fuz_css</code> - it
			includes the theme variables, base styles, and utility classes your code uses:
		</p>
		<Code
			content={`<!-- +layout.svelte -->
<` +
				`script>
	import 'virtual:fuz.css';
	import ThemeRoot from '@fuzdev/fuz_ui/ThemeRoot.svelte';
	import type {Snippet} from 'svelte';

	const {children}: {children: Snippet} = $props();
</script>

<!-- enable theme and color-scheme support -->
<ThemeRoot>
	{@render children()}
</ThemeRoot>`}
		/>
		<aside>
			Importing <code>@fuzdev/fuz_css/style.css</code> or <code>theme.css</code> alongside
			<code>virtual:fuz.css</code> ships that layer twice (the generated CSS already contains it)
			unless the plugin's <code>imported</code> option names it. Importing both full stylesheets is
			utility-only mode, which sets <code>imported: 'all'</code> on the plugin.
		</aside>
		<p>
			<DeclarationLink name="ThemeRoot" /> can be customized with the nonreactive prop
			<code>theme_state</code>:
		</p>
		<Code
			lang="ts"
			content={`import {ThemeState} from '@fuzdev/fuz_ui/theme_state.svelte.js';\nconst theme_state = new ThemeState(...);`}
		/>
		<Code
			content={`<ThemeRoot {theme_state}>
	{@render children()}
</ThemeRoot>`}
		/>
		<aside>
			The <code>theme_state</code> prop is not reactive because it's put in Svelte context without a
			wrapper. This could be fixed, let me know if you have a usecase.
		</aside>
		<p>
			<DeclarationLink name="ThemeRoot" /> sets the <code>theme_state</code> in the Svelte context:
		</p>
		<Code
			lang="ts"
			content={`// get values from the Svelte context provided by
// the nearest \`ThemeRoot\` ancestor:
import {theme_state_context} from '@fuzdev/fuz_ui/theme_state.svelte.js';
const get_theme_state = theme_state_context.get();
const theme_state = $derived(get_theme_state());
theme_state.theme.name; // '${theme_state.theme.name}'
theme_state.color_scheme; // '${theme_state.color_scheme}'
theme_state.contrast; // '${theme_state.contrast}'`}
		/>
		<p>
			For a more complete example, see
			<a href="https://github.com/fuzdev/fuz_template">fuz_template</a>.
		</p>
	</TomeSection>
	<TomeSection>
		<TomeSectionHeader text="More details" />
		<p>
			<DeclarationLink name="ThemeRoot" /> applies the color scheme to the page: when it mounts and
			whenever the setting changes, <code>sync_color_scheme</code> puts the <code>.dark</code> or
			<code>.light</code> class on the <code>:root</code> element, resolving <code>auto</code> from
			the OS preference, and <code>save_color_scheme</code> saves a changed setting to
			<code>localStorage</code>. A root with neither class follows the OS preference in plain CSS.
		</p>
		<p>
			This strategy enables color scheme and theme support with minimal CSS and optimal performance
			for most use cases. The system supports plain CSS usage that can be static or dynamic, or
			imported at buildtime or runtime. It also allows runtime access to the underlying data like
			the <a href="https://css.fuz.dev/docs/variables">style variables</a> if you want to pay the
			performance costs. Scoped theming to one part of the page is planned.
		</p>
		<p>
			<DeclarationLink name="ThemeRoot" /> runs after the page loads, so a saved color scheme would
			flash in. To prevent that, an app puts the inline script
			<DeclarationLink name="COLOR_SCHEME_SCRIPT" /> in its <code>app.html</code>, which reads the
			saved setting and sets the class before the first paint; the default CSP admits it by
			<DeclarationLink name="COLOR_SCHEME_SCRIPT_HASH" />. The script only prevents the flash:
			without it, <DeclarationLink name="ThemeRoot" /> still applies the color scheme when it
			mounts. See also <DeclarationLink name="ColorSchemeInput" />.
		</p>
		<p>
			A saved theme or contrast that differs from the fallback still flashes in after loading. We'll
			try to fix this when the system stabilizes.
		</p>
	</TomeSection>
</TomeContent>

{#if editing_theme}
	<Dialog onclose={() => (editing_theme = null)}>
		<DialogContent>
			<ThemeForm
				theme={editing_theme}
				onsave={(theme) => {
					console.log(`update theme`, theme); // eslint-disable-line no-console
					alert('todo'); // eslint-disable-line no-alert
				}}
			/>
		</DialogContent>
	</Dialog>
{/if}
