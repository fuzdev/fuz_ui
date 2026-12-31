<script lang="ts">
	import Code from '@fuzdev/fuz_code/Code.svelte';

	import GithubLink from '#lib/GithubLink.svelte';
	import { tome_get_by_slug } from '#lib/tome.ts';
	import TomeContent from '#lib/TomeContent.svelte';
	import MdnLink from '#lib/MdnLink.svelte';
	import {
		COLOR_SCHEME_SCRIPT_HASH,
		csp_directive_specs,
		csp_directive_value_defaults,
		SVELTE_LOAD_HANDLER_HASH
	} from '#lib/csp.ts';
	import TomeSectionHeader from '#lib/TomeSectionHeader.svelte';
	import TomeSection from '#lib/TomeSection.svelte';
	import DeclarationLink from '#lib/DeclarationLink.svelte';

	const TOME_SLUG = 'csp';
	const tome = tome_get_by_slug(TOME_SLUG);

	// the hashes are long, so the table shows the name of the constant that holds each
	const hash_names = new Map<string, string>([
		[COLOR_SCHEME_SCRIPT_HASH, 'COLOR_SCHEME_SCRIPT_HASH'],
		[SVELTE_LOAD_HANDLER_HASH, 'SVELTE_LOAD_HANDLER_HASH']
	]);
	const to_default_text = (value: ReadonlyArray<string> | boolean): string =>
		typeof value === 'boolean'
			? String(value)
			: value.map((v) => hash_names.get(v) ?? v).join(', ');

	const defaults = Object.entries(csp_directive_value_defaults).map(([name, value]) => ({
		name,
		text: to_default_text(value)
	}));

	const without_default = csp_directive_specs
		.filter((spec) => !(spec.name in csp_directive_value_defaults))
		.map((spec) => spec.name);
</script>

<!-- eslint-disable svelte/no-useless-mustaches -->

<TomeContent {tome}>
	<section>
		<p>
			<DeclarationLink name="create_csp_directives" /> builds the directives for
			<a href="https://svelte.dev/docs/kit/configuration#csp">SvelteKit's CSP config</a>: a
			<MdnLink path="Web/HTTP/Guides/CSP">Content Security Policy</MdnLink> that is restrictive by
			default. The module also exports the CSP types and data about each directive.
		</p>
		<p>
			A call reads as an audit log: each source you add is named on the directive it applies to, and
			nothing spreads to other directives. A domain is on <code>script-src-elem</code> only if you
			write <code>script-src-elem</code>. The library defaults apply unless you replace them with
			<code>replace_defaults</code>.
		</p>
		<p>Example usage:</p>
		<Code
			lang="ts"
			content={`import {create_csp_directives, type CspDirectives} from '@fuzdev/fuz_ui/csp.ts';

// The library defaults, \`csp_directive_value_defaults\`.
const csp = create_csp_directives();
// Use in vite.config.ts:
// sveltekit({csp: {directives: csp}})

// Add your own sources per directive:
const csp_with_sources = create_csp_directives({
  extend: [
    {
      'img-src': ['https://*.my.domain/'],
      'connect-src': ['https://api.my.domain/'],
      // Scripts load by script-src-elem, not script-src.
      'script-src-elem': ['https://cdn.my.domain/'],
    },
  ],
});

// Combine a shared map with your own:
import {csp_directives_of_fuzdev} from '@fuzdev/fuz_ui/csp_of_fuzdev.ts';
const csp_composed = create_csp_directives({
  extend: [
    csp_directives_of_fuzdev,
    {'connect-src': ['https://api.my.domain/']},
  ],
});

// Replace or remove a directive with \`overrides\`:
const csp_replaced = create_csp_directives({
  extend: [{'connect-src': ['https://api.my.domain/']}],
  overrides: {
    // Wins over \`extend\`; \`null\` removes the directive.
    'frame-src': ['none'],
    'manifest-src': null,
  },
});

// Start from your own defaults:
const csp_custom_defaults = create_csp_directives({
  replace_defaults: {
    'default-src': ['none'],
    'script-src': ['self'],
    'connect-src': ['self', 'https://api.my.domain/'],
  },
  // \`extend\` and \`overrides\` still apply.
});

// Start blank, with no library defaults:
const csp_blank = create_csp_directives({
  replace_defaults: {},
  overrides: {
    'script-src': ['self'],
    'img-src': ['self', 'data:'],
  },
});`}
		/>
	</section>

	<TomeSection>
		<TomeSectionHeader text="Pipeline" />
		<p>Three stages run in order, and each is optional.</p>
		<ol>
			<li>
				<strong>
					<DeclarationLink name="CreateCspDirectivesOptions" />
					<code>replace_defaults</code>
				</strong>
				sets the starting state. Omitted, the start is
				<DeclarationLink name="csp_directive_value_defaults" />. Given, it
				<em>replaces the library defaults</em>: the start is exactly the directives you list.
				<code>{'{}'}</code> starts blank. <code>null</code> throws, so a conditional can't drop the
				defaults by accident.
			</li>
			<li>
				<strong><code>extend</code></strong> appends sources per directive. Its entries apply left
				to right, and a source listed twice appears once. Only directives with array values can be
				extended: the type excludes boolean ones like <code>upgrade-insecure-requests</code>.
			</li>
			<li>
				<strong><code>overrides</code></strong> replaces or removes a directive as the last step, so
				it wins over the other two. <code>null</code> removes the directive from the output.
			</li>
		</ol>
	</TomeSection>

	<TomeSection>
		<TomeSectionHeader text="Adding sources via extend" />
		<p>
			<code>extend</code> is the common path. It adds sources to the directives you name and to no
			others.
		</p>
		<Code
			lang="ts"
			content={`create_csp_directives({
  extend: [
    {
      'img-src': ['https://cdn.fuz.dev/'],
      'connect-src': ['https://api.fuz.dev/'],
    },
  ],
});`}
		/>
		<p>
			One array can hold several entries, which combines a shared map with an app's own sources:
		</p>
		<Code
			lang="ts"
			content={`import {csp_directives_of_fuzdev} from '@fuzdev/fuz_ui/csp_of_fuzdev.ts';

create_csp_directives({
  extend: [
    csp_directives_of_fuzdev,
    {
      'connect-src': ['https://api.fuz.dev/'],
      'img-src': ['https://media.fuz.dev/'],
    },
  ],
});`}
		/>
		<p>
			A directive whose value is <code>['none']</code> can't be extended: <code>extend</code>
			throws. In the library defaults these are <code>default-src</code>, <code>child-src</code>,
			<code>object-src</code>, and <code>base-uri</code>. Put the sources in <code>overrides</code>
			instead, so allowing anything on one of these is visible at the call site. An
			<code>overrides</code> entry for the same directive doesn't prevent the throw, because
			<code>extend</code> runs first. A directive set in your own <code>replace_defaults</code> can
			be extended, but that option replaces every library default.
		</p>
	</TomeSection>

	<TomeSection>
		<TomeSectionHeader text="Replacing values via overrides" />
		<p>
			<code>overrides</code> runs last. It replaces a directive's value or removes the directive,
			and wins over <code>replace_defaults</code> and <code>extend</code>.
		</p>
		<Code
			lang="ts"
			content={`create_csp_directives({
  extend: [{'connect-src': ['https://api.fuz.dev/']}],
  overrides: {
    // Replaces the value, dropping what \`extend\` added above.
    'connect-src': ['self'],

    // Removes the directive, so manifests fall back to default-src.
    'manifest-src': null,

    // Sets a directive that defaults to ['none'].
    'base-uri': ['self'],

    // Boolean directives work too.
    'upgrade-insecure-requests': false,
  },
});`}
		/>
	</TomeSection>

	<TomeSection>
		<TomeSectionHeader text="Custom defaults via replace_defaults" />
		<p>
			<code>replace_defaults</code> sets the starting state, which is otherwise
			<DeclarationLink name="csp_directive_value_defaults" />. Pass a complete map:
			<strong>a directive you don't list is absent</strong>, including security defaults like
			<code>default-src: ['none']</code>. To change a few directives and keep the rest, use
			<code>extend</code> and <code>overrides</code> instead.
		</p>
		<Code
			lang="ts"
			content={`// Only these directives, with no library defaults.
const csp = create_csp_directives({
  replace_defaults: {
    'default-src': ['none'],
    'script-src': ['self'],
    'connect-src': ['self'],
  },
});
// assert.deepEqual(csp, {
//   'default-src': ['none'],
//   'script-src': ['self'],
//   'connect-src': ['self'],
// });

// A hand-written map, still validated on the way in and out.
create_csp_directives({replace_defaults: {}, overrides: {/* ... */}});`}
		/>
		<p>
			<code>null</code> throws, for the option and for any key in it. Omit the option for the
			library defaults, pass <code>{'{}'}</code> to start blank, or remove one directive with
			<code>overrides</code>.
		</p>
	</TomeSection>

	<TomeSection>
		<TomeSectionHeader text="Defaults" />
		<p>
			<DeclarationLink name="csp_directive_value_defaults" /> is the starting state unless
			<code>replace_defaults</code> replaces it. Scripts load from the same origin only, with WASM
			compilation allowed and <code>eval</code> not. Inline styles are allowed.
			<DeclarationLink name="COLOR_SCHEME_SCRIPT_HASH" /> admits the inline script that sets the
			color scheme before first paint. <DeclarationLink name="SVELTE_LOAD_HANDLER_HASH" /> admits
			the one event handler that Svelte's server render adds to an <code>{'<img>'}</code> with
			spread attributes, a <code>use:</code> action, or an <code>onload</code> or
			<code>onerror</code>, and <code>'unsafe-hashes'</code> beside it admits no other. To block
			that one too, set <code>'script-src-attr': ['none']</code> in <code>overrides</code>.
		</p>
		<table>
			<thead>
				<tr>
					<th>directive</th>
					<th>default</th>
				</tr>
			</thead>
			<tbody>
				{#each defaults as item (item.name)}
					<tr>
						<td>{item.name}</td>
						<td>{item.text}</td>
					</tr>
				{/each}
			</tbody>
		</table>
		<p>
			These have no default, so they're absent unless you set them:
			{#each without_default as name, i (name)}
				{#if i > 0},{/if}<code>{name}</code>
			{/each}.
		</p>
	</TomeSection>

	<TomeSection>
		<TomeSectionHeader text="Validation" />
		<p>
			<DeclarationLink name="create_csp_directives" /> validates its options and its result at build
			time, and throws on a mistake instead of returning a broken policy.
		</p>
		<ul>
			<li>
				An unknown directive name in <code>replace_defaults</code>, <code>extend</code>, or
				<code>overrides</code> throws, and the error names it.
			</li>
			<li>
				Extending a directive whose value is <code>['none']</code> throws. Put its sources in
				<code>overrides</code> instead.
			</li>
			<li>
				<code>null</code> for <code>replace_defaults</code>, or for a key in it, throws.
			</li>
			<li>
				<code>null</code> for a key in <code>extend</code> throws, and the error points to
				<code>overrides</code>: <code>extend</code> only appends, and <code>overrides</code>
				removes.
			</li>
			<li>
				<code>undefined</code> for a key in any of the three is skipped, so a conditional like
				<code>{"{'connect-src': is_prod ? [API_URL] : undefined}"}</code> works.
			</li>
			<li>
				An <code>extend</code> entry that isn't an object, like <code>extend: [undefined]</code>,
				throws an error that names the option.
			</li>
			<li>
				A result with <code>'none'</code> beside other sources throws. A browser ignores
				<code>'none'</code> there, so the directive would allow those sources.
			</li>
			<li>
				A result with an empty array throws. A directive with no sources blocks everything, so say
				that with <code>['none']</code>, or omit the directive. <code>report-to</code> and
				<code>require-trusted-types-for</code> take no sources, so omit those. <code>sandbox</code>
				and <code>trusted-types</code> can be empty, which is their strictest value. Set that with
				<code>overrides</code>, since an empty array in <code>extend</code> adds nothing.
			</li>
			<li>
				A result with <code>'unsafe-inline'</code> beside a hash or nonce throws, in the directive
				that governs inline scripts: <code>script-src-elem</code>, or <code>script-src</code> or
				<code>default-src</code> when it's absent. A browser ignores <code>'unsafe-inline'</code>
				there, and SvelteKit's own inline script would be blocked. The defaults hold a hash, so to
				allow every inline script, replace the directive with <code>overrides</code>. With
				<code>'strict-dynamic'</code> there too, it's allowed. In <code>script-src-attr</code>,
				which governs event handlers, <code>'unsafe-inline'</code> beside a hash or nonce always
				throws.
			</li>
			<li>
				A source that isn't a string throws. One can get in through <code>as any</code>, and would
				render as <code>undefined</code> or <code>[object Object]</code> in the header.
			</li>
		</ul>
	</TomeSection>

	<TomeSection>
		<TomeSectionHeader text="Directive specs" />
		<p>
			<!-- TODO component for the `code` here to reference declaration -->
			<DeclarationLink name="csp_directive_specs" /> lists the
			<MdnLink path="Web/HTTP/Reference/Headers/Content-Security-Policy">CSP directives</MdnLink>
			that <DeclarationLink name="create_csp_directives" /> takes, with their fallbacks. Deprecated
			directives are left out.
		</p>
		<table>
			<thead>
				<tr>
					<th>directive</th>
					<th>fallback</th>
					<th>fallback of</th>
				</tr>
			</thead>
			<tbody>
				{#each csp_directive_specs as spec (spec.name)}
					<tr>
						<td>{spec.name}</td>
						<td>{spec.fallback?.join(', ') || ''}</td>
						<td>{spec.fallback_of?.join(', ') || ''}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</TomeSection>
	<aside>
		For more, see the
		<GithubLink path="fuzdev/fuz_ui/blob/main/src/lib/csp.ts">source code</GithubLink> and the tests
		in <GithubLink path="fuzdev/fuz_ui/tree/main/src/test">src/test/csp.*.test.ts</GithubLink>.
	</aside>
</TomeContent>
