<!--
@component

Renders the full detail view for an exported declaration.
Handles all svelte-docinfo declaration kinds (function, class, interface,
type, variable, enum, component, snippet) and their kind-specific fields
including parameters, props, CSS custom properties, members, overloads,
external types, and more.

Each field (member, prop, parameter) is headed by its signature in the form
TypeScript declares it, `readonly name?: Type = default`, composed from the
structured data so every type links on its own (see `declaration_detail.ts`).
A function's signature is composed the same way, and a parameter gets a row
of its own only when it has more to say than that signature shows. A
callable whose extraction failed (`partial`) keeps the flat signature. Each
rendered field carries its `Declaration.field` fragment as an `id`.

@see `declaration.svelte.ts` for the `Declaration` wrapper class
@see [svelte-docinfo](https://github.com/fuzdev/svelte-docinfo) for the analysis library
-->
<script lang="ts">
	import Code from '@fuzdev/fuz_code/Code.svelte';
	import Mdz from '@fuzdev/mdz/Mdz.svelte';
	import { mdz_from_tsdoc } from '@fuzdev/mdz/tsdoc_mdz.ts';
	import {
		mdz_code_context,
		mdz_codeblock_context,
		mdz_set_context_with_fallback
	} from '@fuzdev/mdz/mdz_contexts.ts';
	import type {
		ComponentCssPropertyJsonInput,
		OverloadJsonInput,
		ParameterJsonInput,
		ThrowsJsonInput,
		TypeJson
	} from 'svelte-docinfo/types.js';

	import type { Declaration } from './declaration.svelte.ts';
	import TypeLink from './TypeLink.svelte';
	import TypeJsonView from './TypeJsonView.svelte';
	import ModuleLink from './ModuleLink.svelte';
	import DocsLink from './DocsLink.svelte';
	import Hashlink from './Hashlink.svelte';
	import { section_depth_context } from './TomeSection.svelte';
	import { dedent_continuation_lines } from './helpers.ts';
	import {
		css_hook_value_names,
		parameter_has_detail,
		prop_is_composable,
		to_declaration_field_fragment,
		to_default_block,
		to_function_signature_tokens,
		member_is_class_constructor,
		to_member_chip_modifiers,
		to_member_signature_tokens,
		to_parameter_doc_name,
		to_parameter_fragment_name,
		to_parameter_signature_tokens,
		to_prop_signature_tokens,
		sort_css_properties_by_name,
		type SignatureToken
	} from './declaration_detail.ts';
	import { css_vocabulary_context } from './css_vocabulary.ts';
	import { fuz_ui_texts_context } from './fuz_ui_texts.ts';
	import SplitText from './SplitText.svelte';

	const { declaration }: { declaration: Declaration } = $props();

	const get_texts = fuz_ui_texts_context.get();
	const texts = $derived(get_texts());

	// headings render through `svelte:element`, so declare the tags for
	// fuz_css extraction
	// @fuz-elements h3 h4 h5 h6 strong

	type HeadingTag = 'h3' | 'h4' | 'h5' | 'h6';

	const to_heading_tag = (level: number): HeadingTag => `h${Math.min(level, 6)}` as HeadingTag;

	// heading levels follow the enclosing `TomeSection`, whose header is the
	// declaration's own heading (`h2` at depth 1, `h3` at 2, `h4` deeper, as
	// `TomeSectionHeader` picks); outside any section they match a module page
	const section_depth = section_depth_context.get();
	const declaration_level = section_depth === 0 ? 3 : Math.min(section_depth + 1, 4);
	/** A section label (`parameters`, `members`). */
	const label_tag = to_heading_tag(declaration_level + 1);
	/** A field's name. */
	const field_tag = to_heading_tag(declaration_level + 2);
	/** A parameter of a field. */
	const nested_tag = to_heading_tag(declaration_level + 3);

	// functions and snippets get their signature composed from the structured
	// fields, linking each type; a failed extraction keeps the flat one
	const signature_tokens = $derived.by(() => {
		const { kind } = declaration;
		if ((kind !== 'function' && kind !== 'snippet') || declaration.declaration_json.partial) {
			return undefined;
		}
		return to_function_signature_tokens(declaration.name, {
			genericParams: declaration.generic_params,
			parameters: declaration.parameters,
			returnType: declaration.return_type,
			returnTypeInfo: declaration.return_type_info,
			returnPredicate: declaration.return_predicate,
			thisType: declaration.this_type,
			thisTypeInfo: declaration.this_type_info
		});
	});

	// the flat signature, where it says something the heading and a composed
	// signature don't — an interface's or enum's is only its own name
	const type_signature_shown = $derived.by(() => {
		const { type_signature } = declaration;
		if (!type_signature || signature_tokens) return undefined;
		if (type_signature === declaration.name || type_signature === declaration.display_name) {
			return undefined;
		}
		return type_signature;
	});

	// a composed signature already shows each parameter's name and type, so
	// only the ones with more to say get a row
	const parameters_shown = $derived(
		signature_tokens ? declaration.parameters?.filter(parameter_has_detail) : declaration.parameters
	);

	// external types not already shown in the inheritance section — on direct
	// heritage (`interface Props extends HTMLButtonAttributes`) the producer
	// deliberately records the same name in both fields, so the external-types
	// section keeps only what heritage doesn't already display
	const external_types_not_inherited = $derived.by(() => {
		const external_types = declaration.external_types;
		if (!external_types?.length) return undefined;
		const heritage = (declaration.extends_types ?? []).concat(declaration.implements_types ?? []);
		const filtered = external_types.filter((t) => !heritage.includes(t));
		return filtered.length ? filtered : undefined;
	});

	// a component's custom properties by role: the styling hooks get a row
	// each, the rest list by name
	const css_vocabulary = css_vocabulary_context.get();
	const css_roles = $derived(declaration.to_css_custom_property_roles(css_vocabulary));
	const css_hooks = $derived(css_roles.hooks);

	// the lists sort by name; a read nested in a fallback that a hook's row
	// already shows is left out of them
	const to_css_name_list = (
		css_properties: Array<ComponentCssPropertyJsonInput>
	): Array<ComponentCssPropertyJsonInput> =>
		sort_css_properties_by_name(
			css_properties.filter(
				(p) => !(p.nestedInFallback && css_hooks.some((h) => css_hook_value_names(h, p.name)))
			)
		);
	const css_shared_hooks = $derived(to_css_name_list(css_roles.shared_hooks));
	const css_local_properties = $derived(to_css_name_list(css_roles.local));
	const css_tokens = $derived(to_css_name_list(css_roles.tokens));
	const css_reads = $derived(to_css_name_list(css_roles.reads));

	// "inferred" marks the hooks read from the styles rather than documented
	// with `@cssprop`, so they never read as the author's word
	const css_inferred_shown = $derived(css_hooks.some((p) => !p.documented));

	// "local" marks what the component sets itself: a chip on a documented
	// hook's row, and the label of the undocumented ones' list
	const css_local_shown = $derived(
		css_local_properties.length > 0 || css_hooks.some((p) => p.setLocally)
	);

	// "registered" marks a hook an `@property` rule in the component's style
	// registers, which types it and applies to the whole page
	const css_registered_shown = $derived(css_hooks.some((p) => p.registered));

	const to_css_hook_chips = (css_property: ComponentCssPropertyJsonInput): Array<string> => {
		const chips: Array<string> = [];
		if (!css_property.documented) chips.push(texts.api_inferred());
		if (css_property.setLocally) chips.push(texts.api_css_local());
		if (css_property.registered) chips.push(texts.api_css_registered());
		return chips;
	};

	const CSS_INFERRED_NOTE_SLOTS = ['inferred', 'cssprop_tag'] as const;

	const CSS_LOCAL_NOTE_SLOTS = ['local'] as const;

	const CSS_REGISTERED_NOTE_SLOTS = ['registered', 'property_rule'] as const;

	// a documented `default` (the tag's claim) and the style's `fallback` are
	// shown as one row when they agree, as the analyzer compares them
	const css_values_agree = (a: string, b: string): boolean =>
		a.replace(/\s+/g, ' ').trim() === b.replace(/\s+/g, ' ').trim();

	// render mdz inline `code` as API-linking `DocsLink` and fenced blocks as syntax-highlighted
	// `Code`, matching the rest of the docs — the injection mdz core leaves open
	mdz_set_context_with_fallback(mdz_code_context, () => DocsLink);
	mdz_set_context_with_fallback(mdz_codeblock_context, () => Code);

	// Optional prose metadata shared by component props and nested members,
	// rendered in a compact form (the top-level declaration uses prominent
	// sections for the same fields instead).
	interface DocExtras {
		deprecatedMessage?: string;
		internalMessage?: string;
		since?: string;
		examples?: Array<string>;
		seeAlso?: Array<string>;
		throws?: Array<ThrowsJsonInput>;
		mutates?: Record<string, string>;
	}
</script>

<!-- A signature's tokens, adjacent: spacing lives in the token text, and Svelte
	trims the block-boundary whitespace here (locked by the `DeclarationDetail`
	render tests, where `textContent` equality would catch a stray space). -->
{#snippet signature(tokens: Array<SignatureToken>, name_tag: HeadingTag | 'strong')}
	{#each tokens as token, i (i)}
		{#if token.kind === 'keyword'}
			<span class="text_70">{token.text}</span>
		{:else if token.kind === 'name'}
			<svelte:element this={name_tag} class="signature-name">{token.text}</svelte:element>
		{:else if token.kind === 'type'}
			<TypeLink type={token.type} type_info={token.type_info} />
		{:else if token.kind === 'value'}
			<Code lang="ts" content={token.text} inline />
		{:else}
			{token.text}
		{/if}
	{/each}
{/snippet}

<!-- A function's or overload's signature as a block; `title` keeps the checker's flat rendering reachable on hover. -->
{#snippet signature_block(tokens: Array<SignatureToken>, title: string | undefined)}
	<code class="declaration-signature signature-block" {title}>
		{@render signature(tokens, 'strong')}
	</code>
{/snippet}

<!-- A field's heading line: its signature, any chips, and the hashlink to its `id`. -->
{#snippet field_header(
	tokens: Array<SignatureToken>,
	tag: HeadingTag,
	fragment: string | undefined,
	chips?: Array<string>,
	title?: string
)}
	<div class="field-header mb_sm">
		<div class="flex:1 min-width:0">
			<div class="declaration-signature field-signature" {title}>
				{@render signature(tokens, tag)}
			</div>
			{#if chips}
				{#each chips as chip (chip)}
					<span class="chip ml_sm">{chip}</span>
				{/each}
			{/if}
		</div>
		{#if fragment}
			<Hashlink {fragment} aria-label={texts.api_field_hashlink({ fragment })} />
		{/if}
	</div>
{/snippet}

<!-- A default that spans lines, which the signature line leaves out. -->
{#snippet default_block(default_value: string | undefined)}
	{@const block = to_default_block(default_value)}
	{#if block !== undefined}
		<div class="row gap_md mb_md">
			<strong>{texts.api_default()}</strong>
			<Code lang="ts" content={block} />
		</div>
	{/if}
{/snippet}

<!-- A parameter's own row: signature, description, and documented properties. -->
{#snippet param_field(param: ParameterJsonInput, tag: HeadingTag, fragment: string | undefined)}
	<section>
		{@render field_header(to_parameter_signature_tokens(param), tag, fragment)}
		{@render default_block(param.defaultValue)}
		{#if param.description}
			<Mdz content={param.description} class="mb_md" />
		{/if}
		{#if param.propertyDescriptions}
			<ul>
				{#each Object.entries(param.propertyDescriptions) as [path, description] (path)}
					<li>
						<code>{to_parameter_doc_name(param)}{path.startsWith('[') ? '' : '.'}{path}</code
						>{#if description}{' '}— <Mdz content={description} inline />{/if}
					</li>
				{/each}
			</ul>
		{/if}
	</section>
{/snippet}

<!-- What a callable field (method, constructor, callback prop, overload) adds
	beneath its signature: the parameters with more to say, and the `@returns` prose. -->
{#snippet callable_detail(
	parameters: Array<ParameterJsonInput> | undefined,
	return_description: string | undefined,
	tag: HeadingTag,
	fragment_path?: Array<string>
)}
	{@const parameters_with_detail = parameters?.filter(parameter_has_detail)}
	{#if parameters_with_detail?.length}
		<div class="pl_lg my_md">
			{#each parameters_with_detail as param (param)}
				{@render param_field(
					param,
					tag,
					fragment_path &&
						to_declaration_field_fragment(
							declaration.name,
							...fragment_path,
							to_parameter_fragment_name(param, parameters ?? [])
						)
				)}
			{/each}
		</div>
	{/if}
	{#if return_description}
		<!-- a `div`: the prose can hold block content, which a `p` can't -->
		<div class="mb_md">
			<strong>{texts.api_returns()}</strong> <Mdz content={return_description} inline />
		</div>
	{/if}
{/snippet}

{#snippet throws_list(throws: NonNullable<DocExtras['throws']>)}
	<ul>
		{#each throws as thrown (thrown)}
			<li>
				{#if thrown.type}
					<TypeLink type={thrown.type} type_info={thrown.typeInfo} /> -
					<Mdz content={thrown.description} inline />
				{:else}
					<Mdz content={thrown.description} inline />
				{/if}
			</li>
		{/each}
	</ul>
{/snippet}

{#snippet mutates_list(mutates: Record<string, string>)}
	<ul>
		{#each Object.entries(mutates) as [target, description] (target)}
			<li>
				<code>{target}</code>{#if description}{' '}— <Mdz content={description} inline />{/if}
			</li>
		{/each}
	</ul>
{/snippet}

{#snippet see_also_list(see_also: Array<string>)}
	<ul>
		{#each see_also as ref (ref)}
			<li><Mdz content={mdz_from_tsdoc(ref)} /></li>
		{/each}
	</ul>
{/snippet}

<!-- Every signature of an overloaded function or method, each with its own prose
	(a class constructor's without the return, `member_is_class_constructor`). -->
{#snippet overloads_list(
	name: string,
	overloads: Array<OverloadJsonInput>,
	tag: HeadingTag,
	omit_return = false
)}
	{#each overloads as overload, i (i)}
		<section>
			{@render signature_block(
				to_function_signature_tokens(
					name,
					omit_return ? { ...overload, returnType: undefined } : overload
				),
				overload.typeSignature
			)}
			{#if overload.docComment}
				<Mdz content={overload.docComment} class="mb_md" />
			{/if}
			{@render callable_detail(overload.parameters, overload.returnDescription, tag)}
		</section>
	{/each}
{/snippet}

<!-- Compact prose metadata for props and members (deprecated, internal, since, examples, see also, throws, mutates). -->
{#snippet doc_extras(item: DocExtras)}
	<!-- eslint-disable-next-line @typescript-eslint/no-deprecated -->
	{#if item.deprecatedMessage !== undefined}
		<p class="row gap_md">
			<span class="chip">⚠️ {texts.api_deprecated()}</span>
			<!-- eslint-disable-next-line @typescript-eslint/no-deprecated -->
			{#if item.deprecatedMessage}{item.deprecatedMessage}{/if}
		</p>
	{/if}
	{#if item.internalMessage !== undefined}
		<p class="row gap_md">
			<span class="chip">{texts.api_internal()}</span>
			{#if item.internalMessage}{item.internalMessage}{/if}
		</p>
	{/if}
	{#if item.since}
		<p><strong>{texts.api_since()}</strong> {item.since}</p>
	{/if}
	{#if item.examples?.length}
		{#each item.examples as example (example)}
			<Mdz content={example} />
		{/each}
	{/if}
	{#if item.seeAlso?.length}
		<p><strong>{texts.api_see_also()}</strong></p>
		{@render see_also_list(item.seeAlso)}
	{/if}
	{#if item.throws?.length}
		<p><strong>{texts.api_throws()}</strong></p>
		{@render throws_list(item.throws)}
	{/if}
	{#if item.mutates && Object.keys(item.mutates).length}
		<p><strong>{texts.api_mutates()}</strong></p>
		{@render mutates_list(item.mutates)}
	{/if}
{/snippet}

<!-- A comma-separated inline list of type links (extends, implements, external types are rarely more than one).
	`types_info` holds each entry's tree at the same index; external types have none. -->
{#snippet type_list(types: Array<string>, types_info?: Array<TypeJson>)}
	{#each types as type, i (type)}
		{#if i > 0}
			,
		{/if}<TypeLink {type} type_info={types_info?.[i]} />
	{/each}
{/snippet}

<!-- A labeled list of custom property names, the ones that get no row. -->
{#snippet css_name_list(label: string, css_properties: Array<ComponentCssPropertyJsonInput>)}
	{#if css_properties.length}
		<p class="row_wrap gap_xs">
			<strong class="mr_sm">{label}</strong>
			{#each css_properties as css_property (css_property.name)}
				<code>{css_property.name}</code>
			{/each}
		</p>
	{/if}
{/snippet}

<!-- Metadata -->
<p class="row justify-content:space-between">
	<ModuleLink module_path={declaration.module_path} />
	{#if declaration.url_github}
		<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
		<a class="chip" href={declaration.url_github} target="_blank" rel="noopener">
			{texts.api_view_source()}
		</a>
	{/if}
</p>

<!-- chips -->
<!-- eslint-disable-next-line @typescript-eslint/no-deprecated -->
{#if declaration.is_deprecated ||
	declaration.is_internal ||
	declaration.reactivity ||
	declaration.accepts_children ||
	declaration.merged_value ||
	declaration.alias_of
}
	<p class="row_wrap gap_md">
		<!-- eslint-disable-next-line @typescript-eslint/no-deprecated -->
		{#if declaration.is_deprecated}
			<span class="chip">⚠️ {texts.api_deprecated()}</span>
		{/if}
		{#if declaration.is_internal}
			<span class="chip">{texts.api_internal()}</span>
		{/if}
		{#if declaration.reactivity}
			<span class="chip">{declaration.reactivity}</span>
		{/if}
		{#if declaration.accepts_children}
			<span class="chip">{texts.api_accepts_children()}</span>
		{/if}
		{#if declaration.merged_value}
			<span class="chip">{texts.api_value_and_type()}</span>
		{/if}
		{#if declaration.alias_of}
			<span class="chip">
				{declaration.alias_of.module
					? texts.api_alias_of_module({
							name: declaration.alias_of.name,
							module: declaration.alias_of.module
						})
					: texts.api_alias_of({ name: declaration.alias_of.name })}
			</span>
		{/if}
	</p>
{/if}

<!-- also exported from -->
{#if declaration.also_exported_from?.length}
	<p class="row_wrap gap_md">
		<strong>{texts.api_also_exported_from()}</strong>
		{#each declaration.also_exported_from as module_path (module_path)}
			<ModuleLink {module_path} />
		{/each}
	</p>
{/if}

<!-- eslint-disable-next-line @typescript-eslint/no-deprecated -->
{#if declaration.deprecated_message}
	<p>
		<!-- eslint-disable-next-line @typescript-eslint/no-deprecated -->
		{declaration.deprecated_message}
	</p>
{/if}

{#if declaration.internal_message}
	<p>{declaration.internal_message}</p>
{/if}

<!-- signature: composed for functions and snippets, else the flat one -->
{#if signature_tokens}
	{@render signature_block(signature_tokens, declaration.type_signature)}
{:else if type_signature_shown}
	<Code lang="ts" content={type_signature_shown} />
{/if}

<!-- structured type (variables and type aliases; carries what the flat
	signature lost — union members, recovered alias names — with links);
	`type_info_expanded` strips a self-aliased root so a union alias expands
	into its members here instead of linking circularly to itself -->
{#if declaration.type_info_expanded}
	<p class="row gap_md">
		<strong>{texts.api_type()}</strong>
		<TypeJsonView type_info={declaration.type_info_expanded} title={declaration.type_signature} />
	</p>
{/if}

<!-- default (top-level variables; params, props, and members carry theirs in their signature) -->
{#if declaration.default_value}
	<p class="row gap_md">
		<strong>{texts.api_default()}</strong>
		<Code lang="ts" content={declaration.default_value} />
	</p>
{/if}

<!-- documentation -->
{#if declaration.has_documentation}
	<Mdz content={declaration.doc_comment!} class="mb_lg" />
{/if}

<!-- import statement -->
<Code lang="ts" content={declaration.import_statement} />

<!-- parameters -->
{#if parameters_shown?.length}
	<section>
		<svelte:element this={label_tag}>{texts.api_parameters()}</svelte:element>
		{#each parameters_shown as param (param)}
			{@render param_field(
				param,
				field_tag,
				to_declaration_field_fragment(
					declaration.name,
					to_parameter_fragment_name(param, declaration.parameters ?? [])
				)
			)}
		{/each}
	</section>
{/if}

<!-- returns: the type is in the signature, so only the `@returns` prose -->
{#if declaration.return_description}
	<section>
		<svelte:element this={label_tag}>{texts.api_returns()}</svelte:element>
		<Mdz content={declaration.return_description} />
	</section>
{/if}

<!-- component props (for Svelte components) -->
{#if declaration.props?.length}
	<section>
		<svelte:element this={label_tag}>{texts.api_props()}</svelte:element>
		{#each declaration.props as prop (prop)}
			<section>
				{@render field_header(
					to_prop_signature_tokens(prop),
					field_tag,
					to_declaration_field_fragment(declaration.name, prop.name),
					prop.bindable ? ['bindable'] : undefined,
					// the checker's flat type, where the composed callback replaced it
					prop_is_composable(prop) ? prop.type : undefined
				)}
				{@render default_block(prop.defaultValue)}
				{#if prop.description}
					<Mdz content={prop.description} class="mb_md" />
				{/if}
				<!-- a snippet's or callback's parameters -->
				{@render callable_detail(prop.parameters, undefined, nested_tag, [prop.name])}
				{@render doc_extras(prop)}
			</section>
		{/each}
	</section>
{/if}

<!-- CSS custom properties (for Svelte components). The styling hooks, which
	a consumer sets on the component or an ancestor, get a row each:
	`documented` entries come from `@cssprop` tags and arrive first, the rest
	are inferred from the component's styles, each marked inferred, and
	`css_vocabulary_context` sorts the names a design system defines out of
	them. Then, each a sorted list of names: the shared hooks it reads, the
	names it sets itself, the theme tokens it reads, and any other reads -->
{#if css_hooks.length ||
	css_shared_hooks.length ||
	css_local_properties.length ||
	css_tokens.length ||
	css_reads.length
}
	<section>
		<svelte:element this={label_tag}>{texts.api_css_custom_properties()}</svelte:element>
		{#if css_inferred_shown}
			<p>
				<SplitText text={texts.api_css_inferred_note} slots={CSS_INFERRED_NOTE_SLOTS}>
					{#snippet children(slot)}
						{#if slot === 'inferred'}
							<span class="chip">{texts.api_inferred()}</span>
						{:else}
							<code>@cssprop</code>
						{/if}
					{/snippet}
				</SplitText>
			</p>
		{/if}
		{#if css_local_shown}
			<p>
				<SplitText text={texts.api_css_local_note} slots={CSS_LOCAL_NOTE_SLOTS}>
					{#snippet children()}
						<span class="chip">{texts.api_css_local()}</span>
					{/snippet}
				</SplitText>
			</p>
		{/if}
		{#if css_registered_shown}
			<p>
				<SplitText text={texts.api_css_registered_note} slots={CSS_REGISTERED_NOTE_SLOTS}>
					{#snippet children(slot)}
						{#if slot === 'registered'}
							<span class="chip">{texts.api_css_registered()}</span>
						{:else}
							<code>@property</code>
						{/if}
					{/snippet}
				</SplitText>
			</p>
		{/if}
		{#each css_hooks as css_property (css_property.name)}
			<section>
				{@render field_header(
					[{ kind: 'name', text: css_property.name }],
					field_tag,
					to_declaration_field_fragment(declaration.name, css_property.name),
					to_css_hook_chips(css_property)
				)}
				{#if css_property.description}
					<Mdz content={css_property.description} />
				{/if}
				{#if css_property.syntax}
					<div class="row gap_md mb_sm">
						<strong>{texts.api_syntax()}</strong>
						<code>{css_property.syntax}</code>
					</div>
				{/if}
				{#if css_property.default !== undefined}
					<div class="row gap_md">
						<strong>{texts.api_default()}</strong>
						<Code lang="css" content={dedent_continuation_lines(css_property.default)} wrap />
					</div>
				{/if}
				{#if css_property.fallback !== undefined &&
					(css_property.default === undefined ||
						!css_values_agree(css_property.default, css_property.fallback))
				}
					<div class="row gap_md">
						<strong>{texts.api_fallback()}</strong>
						{#if css_property.fallback}
							<Code lang="css" content={dedent_continuation_lines(css_property.fallback)} wrap />
						{:else}
							<!-- `var(--a,)`, a fallback of nothing -->
							<span>{texts.api_empty()}</span>
						{/if}
					</div>
				{/if}
			</section>
		{/each}
		{@render css_name_list(texts.api_css_shared_hooks(), css_shared_hooks)}
		{@render css_name_list(texts.api_css_local(), css_local_properties)}
		{@render css_name_list(texts.api_css_tokens(), css_tokens)}
		{@render css_name_list(texts.api_css_reads(), css_reads)}
	</section>
{/if}

<!-- overloads -->
{#if declaration.overloads?.length}
	<section>
		<svelte:element this={label_tag}>{texts.api_overloads()}</svelte:element>
		<!-- an overload's parameters sit directly under the `overloads` label -->
		{@render overloads_list(declaration.name, declaration.overloads, field_tag)}
	</section>
{/if}

<!-- external types whose contributions are filtered out of (or, on
	interfaces/classes, never enumerated in) props/members; a component prop
	its `$props()` destructuring names is documented anyway -->
{#if external_types_not_inherited}
	<section>
		<svelte:element this={label_tag}>{texts.api_external_types()}</svelte:element>
		<div class="row_wrap gap_md">
			{@render type_list(external_types_not_inherited)}
		</div>
	</section>
{/if}

<!-- generics, unless a composed signature already states them with their
	constraints and defaults -->
{#if declaration.generic_params.length && !signature_tokens}
	<section>
		<div class="row gap_md">
			<svelte:element this={label_tag}>{texts.api_generics()}</svelte:element>
			<!-- plain code: `TypeLink` would link the declaration to itself -->
			<Code lang="ts" content={declaration.display_name} inline />
		</div>
		{#each declaration.generic_params as generic (generic)}
			<section>
				<svelte:element this={field_tag}><code>{generic.name}</code></svelte:element>
				{#if generic.constraint}
					<div class="row gap_md">
						<strong>{texts.api_constraint()}</strong>
						<TypeLink type={generic.constraint} type_info={generic.constraintInfo} />
					</div>
				{/if}
				{#if generic.defaultType}
					<div class="row gap_md">
						<strong>{texts.api_default()}</strong>
						<TypeLink type={generic.defaultType} type_info={generic.defaultTypeInfo} />
					</div>
				{/if}
			</section>
		{/each}
	</section>
{/if}

<!-- Extends/Implements -->
{#if declaration.extends_types?.length || declaration.implements_types?.length}
	<section>
		<svelte:element this={label_tag}>{texts.api_inheritance()}</svelte:element>
		{#if declaration.extends_types?.length}
			<div class="row_wrap gap_md">
				<strong>{texts.api_extends()}</strong>
				{@render type_list(declaration.extends_types, declaration.extends_types_info)}
			</div>
		{/if}
		{#if declaration.implements_types?.length}
			<div class="row_wrap gap_md">
				<strong>{texts.api_implements()}</strong>
				{@render type_list(declaration.implements_types, declaration.implements_types_info)}
			</div>
		{/if}
	</section>
{/if}

<!-- throws -->
{#if declaration.throws.length}
	<section>
		<svelte:element this={label_tag}>{texts.api_throws()}</svelte:element>
		{@render throws_list(declaration.throws)}
	</section>
{/if}

<!-- mutates -->
{#if declaration.mutates && Object.keys(declaration.mutates).length}
	<section>
		<svelte:element this={label_tag}>{texts.api_mutates()}</svelte:element>
		{@render mutates_list(declaration.mutates)}
	</section>
{/if}

<!-- since -->
{#if declaration.since}
	<section>
		<svelte:element this={label_tag}>{texts.api_since()}</svelte:element>
		<p>{declaration.since}</p>
	</section>
{/if}

<!-- members (classes, interfaces, types, enums) -->
{#if declaration.members?.length}
	<section>
		<svelte:element this={label_tag}>{texts.api_members()}</svelte:element>
		{#each declaration.members as member (member)}
			{@const chip_modifiers = to_member_chip_modifiers(member)}
			<section>
				{@render field_header(
					to_member_signature_tokens(member, { omit_type: declaration.kind === 'enum' }),
					field_tag,
					to_declaration_field_fragment(declaration.name, member.name),
					member.kind === 'variable' && member.reactivity
						? chip_modifiers.concat(member.reactivity)
						: chip_modifiers,
					// the checker's flat signature, where the composed one replaced it
					member.kind === 'variable' ? undefined : member.typeSignature
				)}
				{#if member.kind !== 'constructor'}
					{@render default_block(member.defaultValue)}
				{/if}
				{#if member.docComment}
					<Mdz content={member.docComment} class="mb_md" />
				{/if}
				{#if member.kind !== 'variable'}
					{#if member.overloads?.length}
						<!-- the header shows the first signature; each overload carries
							its own parameters and returns prose -->
						<p><strong>{texts.api_overloads()}</strong></p>
						<div class="pl_lg my_md">
							{@render overloads_list(
								member.name,
								member.overloads,
								nested_tag,
								member_is_class_constructor(member)
							)}
						</div>
					{:else}
						{@render callable_detail(
							member.parameters,
							member.kind === 'function' ? member.returnDescription : undefined,
							nested_tag,
							[member.name]
						)}
					{/if}
				{/if}
				{@render doc_extras(member)}
			</section>
		{/each}
	</section>
{/if}

<!-- examples -->
{#if declaration.examples.length}
	<section>
		<svelte:element this={label_tag}>{texts.api_examples()}</svelte:element>
		{#each declaration.examples as example (example)}
			<Mdz content={example} />
		{/each}
	</section>
{/if}

<!-- see also -->
{#if declaration.see_also.length}
	<section>
		<svelte:element this={label_tag}>{texts.api_see_also()}</svelte:element>
		{@render see_also_list(declaration.see_also)}
	</section>
{/if}

<style>
	section section:not(:last-child) {
		margin-bottom: var(--space_xl2);
	}

	/* the hashlink sits at the row's end, as in a section header, so it never
	   wraps under a long signature */
	.field-header {
		/* anchors the hashlink's scroll target */
		position: relative;
		display: flex;
		align-items: flex-start;
		/* sized with the row, so a row with one is no taller than a row without */
		--hashlink_font_size: 1em;
	}
	.field-header:hover {
		--hashlink_opacity: 1;
	}
	/* a field reached by its fragment: the tint spreads past the text without
	   moving it */
	.field-header:has(:global(:target)) {
		background-color: var(--ink_05);
		box-shadow: 0 0 0 var(--space_xs) var(--ink_05);
		border-radius: var(--border_radius_xs);
	}
	/* flows inline with the chips after it */
	.field-signature {
		display: inline;
	}

	/* a signature reads as one line of code: the types inside it contribute
	   syntax coloring and links, not pills of their own */
	.declaration-signature {
		font-family: var(--font_family_mono);
	}
	.declaration-signature :global(code) {
		display: inline;
		background: transparent;
		padding: 0;
	}
	/* a linked type is a plain link here, not a chip, so the line keeps
	   TypeScript's own spacing */
	.declaration-signature :global(a.chip) {
		padding: 0;
		background: transparent;
		font-weight: inherit;
		text-decoration: var(--link_decoration);
	}
	.declaration-signature :global(a.chip:hover) {
		text-decoration: var(--link_decoration_hover);
	}
	.signature-block {
		display: block;
		padding: var(--space_xs3) var(--space_xs);
	}
	.signature-block:not(:last-child) {
		margin-bottom: var(--space_lg);
	}

	/* the name is the field's heading, set inline in its signature */
	.signature-name {
		display: inline;
		margin: 0;
		font: inherit;
		font-weight: 700;
		letter-spacing: normal;
		text-transform: none;
	}
</style>
