<!--
@component

A sticky bar with the breadcrumb, followed by `children`.

@cssprop --docs_primary_nav_height - height of the bar, which `Docs` sets and which has no
default
@cssprop --docs_primary_nav_z_index - stacking of the sticky nav, `10` by default
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { scrollY } from 'svelte/reactivity/window';
	import type { SvelteHTMLElements } from 'svelte/elements';

	import Breadcrumb from './Breadcrumb.svelte';

	const {
		children,
		...rest
	}: SvelteHTMLElements['div'] & {
		children?: Snippet;
	} = $props();

	const scrolled = $derived(scrollY.current && scrollY.current > 0);
</script>

<div {...rest} class={['docs-primary-nav', { scrolled }, rest.class]}>
	<div class="background" aria-hidden="true"></div>
	<div class="content">
		<div class="start">
			<Breadcrumb />
		</div>
		{@render children?.()}
	</div>
</div>

<style>
	.docs-primary-nav {
		position: sticky;
		top: 0;
		z-index: var(--docs_primary_nav_z_index, 10);
		background-color: var(--shade_00);
		height: var(--docs_primary_nav_height);
		transition: box-shadow var(--duration_2);
		box-shadow: none;
	}

	.scrolled {
		box-shadow: var(--shadow_bottom_xs)
			color-mix(
				in oklab,
				var(--shadow_color, var(--shadow_color_umbra)) var(--shadow_alpha_30),
				transparent
			);
	}

	.background {
		position: absolute;
		z-index: -1;
		width: 100%;
		height: 100%;
		background-color: var(--shade_10);
	}

	.content {
		max-width: 1300px;
		height: 100%;
		margin: 0 auto;
		display: flex;
	}

	.start {
		--font_size: var(--font_size_xl);
		height: 100%;
		display: flex;
		flex: 1;
		padding-left: var(--space_md);
	}

	/* sync this breakpoint with `Docs` */
	@media (max-width: 800px) {
		.start {
			--font_size: var(--font_size_lg);
		}
	}
	@media (max-width: 550px) {
		.start {
			--font_size: var(--font_size_md);
		}
	}
</style>
