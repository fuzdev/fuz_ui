import type { SvelteHTMLElements } from 'svelte/elements';

/**
 * An icon as data, rendered by `Svg`. See that component for what untrusted data can and
 * can't do.
 */
export interface SvgData {
	/**
	 * The attributes of each `path` element. A path's own `fill` overrides the `fill` of the
	 * data and of the component.
	 */
	paths?: Array<{ d: string } & SvelteHTMLElements['path']> | null;
	/**
	 * An inline `style` for the root `svg` element. The component's `style` prop is added after
	 * it, so it wins where both set a property.
	 */
	style?: string | null;
	/**
	 * The `fill` of every path. The component's `fill` prop and a path's own `fill` override it.
	 * @default 'currentColor'
	 */
	fill?: string | null;
	/**
	 * The accessible name, applied as `aria-label`. The component's `label` and `aria-label`
	 * props override it.
	 */
	label?: string | null;
	/** @default '0 0 100 100' */
	viewBox?: string | null;
	gradients?: Array<SvgGradient> | null;
}

/** A gradient, which a path's `fill` or `stroke` refers to as `url(#id)`. */
export interface SvgGradient {
	type: 'linear' | 'radial';
	/**
	 * The id a path refers to. Inline svgs share the document's ids, so pick one unique to the
	 * icon. When two icons use the same id, both get the gradient that comes first in the
	 * document.
	 */
	id: string;
	stops: Array<SvgGradientStop>;
	/**
	 * Attributes of the gradient element, such as `gradientUnits`, `cx`, `cy`, and `r` for a
	 * radial one, or `x1`, `y1`, `x2`, and `y2` for a linear one.
	 */
	attrs?: (SvelteHTMLElements['radialGradient'] & SvelteHTMLElements['linearGradient']) | null;
}

export interface SvgGradientStop {
	/** The stop's position along the gradient, like `0.5` or `'50%'`. */
	offset: string | number;
	color: string;
	opacity?: string | number | null;
}
