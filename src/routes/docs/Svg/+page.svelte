<script lang="ts">
	import Code from '@fuzdev/fuz_code/Code.svelte';

	import { tome_get_by_slug } from '#lib/tome.ts';
	import Svg from '#lib/Svg.svelte';
	import Icon from '#lib/Icon.svelte';
	import DeclarationLink from '#lib/DeclarationLink.svelte';
	import TomeLink from '#lib/TomeLink.svelte';
	import { icon_checkmark, icon_copy } from '#lib/icons.ts';
	import TomeContent from '#lib/TomeContent.svelte';
	import TomeSection from '#lib/TomeSection.svelte';
	import TomeSectionHeader from '#lib/TomeSectionHeader.svelte';
	import { logo_fuz, logo_github } from '#lib/logos.ts';
	import type { SvgData } from '#lib/svg.ts';

	const TOME_SLUG = 'Svg';
	const tome = tome_get_by_slug(TOME_SLUG);

	const logo_fuz_gradient = {
		label: 'a friendly green-to-blue gradient spider facing you',
		fill: 'url(#logo_fuz_gradient)',
		paths: logo_fuz.paths,
		gradients: [
			{
				type: 'linear',
				id: 'logo_fuz_gradient',
				stops: [
					{ offset: '0%', color: '#3db33d' },
					{ offset: '100%', color: '#6199d1' }
				]
			}
		]
	} satisfies SvgData;

	const logo_fuz_annotated = {
		label: 'a friendly brown spider facing you, named fuz',
		fill: logo_fuz.fill,
		paths: logo_fuz.paths,
		viewBox: '0 0 100 136',
		annotations: [
			{
				x: 50,
				y: 114,
				lines: ['fuz', 'friendly user zystem'],
				'text-anchor': 'middle',
				'font-size': 9
			}
		]
	} satisfies SvgData;
</script>

<!-- eslint-disable svelte/no-useless-mustaches -->

<TomeContent {tome}>
	<section>
		<!-- TODO make this a generic data-driven helper -->
		<Code lang="ts" content={`import Svg from '@fuzdev/fuz_ui/Svg.svelte';`} />
		<Code content={`<Svg data={logo_fuz} />`} />
		<p>Fills available space by default:</p>
		<Svg data={logo_fuz} />
	</section>
	<TomeSection>
		<TomeSectionHeader text="Icon" />
		<p>
			<DeclarationLink name="Svg" /> scales to its container. For an icon that sits with text, use
			<DeclarationLink name="Icon" />: <code>1em</code> square, inline, and never squeezed by a flex
			container. It's decorative by default, hidden from screen readers since the text beside it
			says what it means; pass <code>label</code> when it stands alone outside a button.
		</p>
		<p>
			An <code>icon_button</code> is sized for a <code>Svg</code>, which fills it, where an
			<code>Icon</code> would sit at text size in the middle. Name an icon-only button with its
			<code>title</code>, the name and the browser's tooltip over the whole button, or with a
			<TomeLink slug="Tooltip" />, which the keyboard's focus shows too, and hide the icon with
			<code>aria-hidden</code>.
		</p>
		<Code content={`<button type="button"><Icon data={icon_copy} /> copy</button>`} />
		<p>
			<button type="button"><Icon data={icon_copy} /> copy</button> text with an icon
			<Icon data={icon_checkmark} /> inline
		</p>
	</TomeSection>
	<TomeSection>
		<TomeSectionHeader text="With custom size" />
		<p>
			Set <code>size</code>: (see the
			<a href="https://css.fuz.dev/docs/typography#font-sizes">fuz_css typography docs</a>)
		</p>
		<Code content={`<Svg data={logo_fuz} size="var(--icon_size_xl)" />`} />
		<p><Svg data={logo_fuz} size="var(--icon_size_xl)" /></p>
		<Code content={`<Svg data={logo_fuz} size="var(--icon_size_sm)" />`} />
		<p><Svg data={logo_fuz} size="var(--icon_size_sm)" /></p>
		<p>
			Set <code>--font_size</code> on the component or a parent:
		</p>
		<Code
			content={`<span style:--font_size="var(--icon_size_xl)"><Svg data={logo_fuz} /></span>`}
		/>
		<p><span style:--font_size="var(--icon_size_xl)"><Svg data={logo_fuz} /></span></p>
	</TomeSection>
	<TomeSection>
		<TomeSectionHeader text="With custom color" />
		<p>
			Set <code>fill</code>: (see the
			<a href="https://css.fuz.dev/docs/colors#color-variables">fuz_css colors docs</a>)
		</p>
		<Code content={`<Svg data={logo_fuz} fill="var(--palette_d_50)" />`} />
		<p class="width_atmost_sm">
			<Svg data={logo_fuz} fill="var(--palette_d_50)" />
		</p>
		<Code content={`<Svg data={logo_fuz} fill="var(--palette_b_50)" />`} />
		<p class="width_atmost_sm">
			<Svg data={logo_fuz} fill="var(--palette_b_50)" />
		</p>
		<p>
			Set <code>color</code> on the component or a parent (the default fill is
			<code>currentColor</code>), for svgs that have no default fill:
		</p>
		<Code content={`<span style:color="var(--palette_i_50)"><Svg data={logo_github} /></span>`} />
		<p class="width_atmost_sm">
			<span style:color="var(--palette_i_50)"><Svg data={logo_github} /></span>
		</p>
	</TomeSection>
	<TomeSection>
		<TomeSectionHeader text="With gradients" />
		<p>
			Define gradients on the data with <code>gradients</code> and reference them by id from a
			<code>fill</code> or <code>stroke</code>:
		</p>
		<Code
			lang="ts"
			content={`const logo_fuz_gradient = {
	label: 'a friendly green-to-blue gradient spider facing you',
	fill: 'url(#logo_fuz_gradient)',
	paths: logo_fuz.paths,
	gradients: [
		{
			type: 'linear',
			id: 'logo_fuz_gradient',
			stops: [
				{offset: '0%', color: '#3db33d'},
				{offset: '100%', color: '#6199d1'},
			],
		},
	],
} satisfies SvgData;`}
		/>
		<Code content={`<Svg data={logo_fuz_gradient} />`} />
		<p class="width_atmost_sm">
			<Svg data={logo_fuz_gradient} />
		</p>
	</TomeSection>
	<TomeSection>
		<TomeSectionHeader text="With annotations" />
		<p>
			Put text in the drawing with <code>annotations</code>. Each is a point and its
			<code>lines</code>, drawn over the paths and filled as they are. Text in an svg doesn't wrap,
			so each line is given. Sizes are in the <code>viewBox</code>'s units, so the text scales with
			the drawing, and its font is the page's.
		</p>
		<Code
			lang="ts"
			content={`const logo_fuz_annotated = {
	label: 'a friendly brown spider facing you, named fuz',
	fill: logo_fuz.fill,
	paths: logo_fuz.paths,
	viewBox: '0 0 100 136',
	annotations: [
		{
			x: 50,
			y: 114,
			lines: ['fuz', 'friendly user zystem'],
			'text-anchor': 'middle',
			'font-size': 9,
		},
	],
} satisfies SvgData;`}
		/>
		<Code content={`<Svg data={logo_fuz_annotated} />`} />
		<p class="width_atmost_sm">
			<Svg data={logo_fuz_annotated} />
		</p>
	</TomeSection>
</TomeContent>
