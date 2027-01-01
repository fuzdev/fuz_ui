<script lang="ts">
	import Code from '@fuzdev/fuz_code/Code.svelte';

	import DeclarationLink from '#lib/DeclarationLink.svelte';
	import RadioGroup from '#lib/RadioGroup.svelte';
	import TomeContent from '#lib/TomeContent.svelte';
	import TomeLink from '#lib/TomeLink.svelte';
	import TomeSection from '#lib/TomeSection.svelte';
	import TomeSectionHeader from '#lib/TomeSectionHeader.svelte';
	import { tome_get_by_slug } from '#lib/tome.ts';

	const TOME_SLUG = 'RadioGroup';
	const tome = tome_get_by_slug(TOME_SLUG);

	const sizes = ['small', 'medium', 'large'];
	let size = $state.raw('medium');

	const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
	let day = $state.raw('Wed');

	const id = $props.id();
</script>

<TomeContent {tome}>
	<section>
		<p>
			<DeclarationLink name="RadioGroup" /> is a choice between a few options that all show at once,
			as a row of joined buttons that work as radio buttons.
		</p>
		<Code lang="ts" content={`import RadioGroup from '@fuzdev/fuz_ui/RadioGroup.svelte';`} />
		<Code
			content={`<RadioGroup
	label="size"
	options={['small', 'medium', 'large']}
	bind:value={size}
	option_label={(size) => size}
/>`}
		/>
		<div class="mb_lg">
			<RadioGroup label="size" options={sizes} bind:value={size} option_label={(s) => s} />
		</div>
		<p>
			The group is one tab stop, on the selected option, or on the first when none is selected. The
			arrow keys move the focus and select at once, and wrap at the ends.
		</p>
		<p>
			<code>onselect</code> is called after each pick, but not for the option that's already
			selected. For a group with nothing picked yet, <code>value</code> can be
			<code>undefined</code>.
		</p>
	</section>
	<TomeSection>
		<TomeSectionHeader text="When not to use it" />
		<p>
			Going from the first option to the last with the arrow keys selects each one between. When a
			selection costs something, like a request to a server, use buttons with
			<code>aria-pressed</code>, which take a press each. For more options than fit in view, use a
			<code>select</code>, and for links between pages, <TomeLink slug="Tabs" />.
		</p>
	</TomeSection>
	<TomeSection>
		<TomeSectionHeader text="Layout and name" />
		<p>
			A <code>class</code> of <code>unstyled</code> drops the joined row and its color, so the
			buttons can be laid out as a grid or a stack. Give each group a name, with a
			<code>label</code> or with the <code>id</code> of a visible title in
			<code>aria-labelledby</code>:
		</p>
		<Code
			content={`<div class="title" id="day">Day</div>
<RadioGroup
	aria-labelledby="day"
	class="unstyled display:grid grid-template-columns:repeat(4,1fr) gap_xs"
	options={days}
	bind:value={day}
	option_label={(day) => day}
/>`}
		/>
		<div class="width_atmost_sm mb_lg">
			<div class="title" {id}>Day</div>
			<RadioGroup
				aria-labelledby={id}
				class="unstyled display:grid grid-template-columns:repeat(4,1fr) gap_xs"
				options={days}
				bind:value={day}
				option_label={(d) => d}
			/>
		</div>
		<p><code>disabled</code> disables the whole group.</p>
	</TomeSection>
	<TomeSection>
		<TomeSectionHeader text="Custom content" />
		<p>
			Pass <code>children</code> to render each button's content from its option.
			<code>option_label</code> is then the button's accessible name.
		</p>
		<p>
			To build your own group with <code>role="radiogroup"</code>, use
			<DeclarationLink name="radio_handle_keydown" /> on each radio button for the arrow keys, and
			set the tab stop yourself.
		</p>
	</TomeSection>
	<TomeSection>
		<TomeSectionHeader text="Refusing a pick" />
		<p>
			To decide which picks to keep, bind a getter and a setter. With a plain <code>value</code>,
			the group shows each pick even if your code ignores it, until you pass another value.
		</p>
		<Code
			content={`<RadioGroup
	label="size"
	options={sizes}
	bind:value={
		() => size,
		(picked) => {
			if (in_stock(picked)) size = picked;
		}
	}
	option_label={(size) => size}
/>`}
		/>
	</TomeSection>
	<TomeSection>
		<TomeSectionHeader text="Theme settings" />
		<p>
			<DeclarationLink name="ColorSchemeInput" /> and <DeclarationLink name="ContrastInput" /> are
			this component with fixed options, and <DeclarationLink name="ThemeInput" /> is a stack of
			themes with the same keys. See <TomeLink slug="ThemeRoot" />.
		</p>
	</TomeSection>
</TomeContent>
