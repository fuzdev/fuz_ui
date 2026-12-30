import type { SvelteHTMLElements } from 'svelte/elements';

/**
 * An icon or a drawing as data, rendered by `Svg`. See that component for what untrusted data
 * can and can't do.
 */
export interface SvgData {
	/**
	 * The attributes of each `path` element. A path's own `fill` overrides the `fill` of the
	 * data and of the component.
	 */
	paths?: Array<{ d: string } & SvelteHTMLElements['path']> | null;
	/**
	 * An inline `style` for the root `svg` element. The component's `style` prop is added after
	 * it, so it wins where both set a property. `Svg` sets `width`, `height`, `aspect-ratio`, and
	 * `flex-shrink` itself, over both.
	 */
	style?: string | null;
	/**
	 * The `fill` of every path and annotation. The component's `fill` prop and a path's or an
	 * annotation's own `fill` override it.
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
	/** Text in the drawing, each a `text` element drawn after the paths, so over them. */
	annotations?: Array<SvgAnnotation> | null;
}

/**
 * A piece of text at a point in an `Svg`. Its lengths, `font-size` included, are in the
 * `viewBox`'s units, so the text scales with the drawing. Its font is the page's unless a
 * `font-family` or a `style` sets one.
 */
export type SvgAnnotation = {
	/**
	 * The lines of text, top to bottom. Text in an svg doesn't wrap, so a long line runs on:
	 * break it here.
	 */
	lines: Array<string>;
	/** Where every line starts, ends, or centers, by `text-anchor`. */
	x: number | string;
	/** The baseline of the first line. Each later line is `line_height` below the one before. */
	y: number | string;
	/**
	 * The distance between baselines, in `em` of the text's `font-size`.
	 * @default 1.2
	 */
	line_height?: number | null;
} & SvelteHTMLElements['text'];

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
	attrs?: (SvelteHTMLElements['radialGradient'] & SvelteHTMLElements['linearGradient']) | null;
}

export interface SvgGradientStop {
	/** The stop's position along the gradient, like `0.5` or `'50%'`. */
	offset: string | number;
	color: string;
	opacity?: string | number | null;
}
