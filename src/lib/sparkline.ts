/**
 * The vertical scale of a sparkline. A nonlinear one compresses the top of the range, so small
 * values stay legible under a large shared max.
 *
 * A number is a power exponent above 0 and up to 1, and a smaller one compresses more: 1 is
 * linear, and `1 / 3` is the cube root. `log` is the logarithm of 1 plus the value, so it
 * compresses more the larger the max is, and at a max near 1 it's close to linear.
 */
export type SparklineScale = 'linear' | 'sqrt' | 'log' | number;

export interface SparklineOptions {
	/** The width of the drawing area in px. */
	width: number;
	/** The height of the drawing area in px. */
	height: number;
	/**
	 * The value drawn at full height and full alpha, as is any above it. Defaults to the largest
	 * of the values. Pass sparklines the same one to compare them. A max of 0 or less counts as
	 * 1, so all zeros draw flat at the bottom.
	 */
	max?: number;
	/**
	 * The vertical scale of the points, which doesn't affect their alpha.
	 * @default 'linear'
	 */
	scale?: SparklineScale;
	/** @default 2 */
	stroke_width?: number;
	/**
	 * The alpha at a value of 0, scaling linearly to 1 at the max.
	 * @default 0.4
	 */
	alpha_floor?: number;
	/**
	 * Whether to leave room for a dot at the last point, its radius the `stroke_width`.
	 * @default false
	 */
	end_dot?: boolean;
}

/** A gradient stop of the line's fade. */
export interface SparklineStop {
	/**
	 * The position across `width`, from 0 to 1, for a gradient that spans `width` in
	 * `userSpaceOnUse` units.
	 */
	offset: number;
	/** From `alpha_floor` to 1. */
	opacity: number;
}

export interface SparklineGeometry {
	/** The `points` attribute of a `<polyline>`. */
	points: string;
	/**
	 * The gradient stops of the line's fade. A run of equal alphas has only its first and last,
	 * so a long flat stretch costs two.
	 */
	stops: Array<SparklineStop>;
	end_x: number;
	end_y: number;
	end_alpha: number;
	dot_radius: number;
}

const round = (n: number): number => Math.round(n * 100) / 100;

/**
 * Computes the points, fade, and end of a sparkline's line, or `null` for fewer than two
 * values.
 *
 * @param values - numbers from 0 up; a negative one is drawn as 0
 */
export const sparkline_geometry = (
	values: Array<number>,
	options: SparklineOptions
): SparklineGeometry | null => {
	if (values.length < 2) return null;
	const {
		width,
		height,
		max,
		scale = 'linear',
		stroke_width = 2,
		alpha_floor = 0.4,
		end_dot = false
	} = options;
	const local_max = max ?? Math.max(0, ...values);
	const scale_max = local_max > 0 ? local_max : 1;
	const dot_radius = stroke_width;
	// inset by half the stroke (or the dot radius) so the extremes aren't clipped
	const pad = end_dot ? Math.max(stroke_width / 2, dot_radius) : stroke_width / 2;
	const clamp = (value: number): number => Math.max(0, Math.min(value, scale_max));
	const x_coord = (index: number): number =>
		pad + (index * (width - 2 * pad)) / (values.length - 1);
	const y_coord = (value: number): number => {
		const clamped = clamp(value);
		const ratio = clamped / scale_max;
		const scaled =
			scale === 'linear'
				? ratio
				: scale === 'sqrt'
					? Math.sqrt(ratio)
					: scale === 'log'
						? Math.log1p(clamped) / Math.log1p(scale_max)
						: ratio ** scale;
		return height - pad - scaled * (height - 2 * pad);
	};
	const alpha = (value: number): number =>
		alpha_floor + (1 - alpha_floor) * (clamp(value) / scale_max);

	const points = values
		.map((value, index) => `${round(x_coord(index))},${round(y_coord(value))}`)
		.join(' ');

	const opacities = values.map((value) => round(alpha(value)));
	const stops: Array<SparklineStop> = [];
	for (let i = 0; i < values.length; i++) {
		const opacity = opacities[i]!;
		// keep the first and last stops and each run's boundaries; drop run interiors
		if (
			i > 0 &&
			i < values.length - 1 &&
			opacity === opacities[i - 1] &&
			opacity === opacities[i + 1]
		) {
			continue;
		}
		stops.push({ offset: round(x_coord(i) / width), opacity });
	}

	return {
		points,
		stops,
		end_x: round(x_coord(values.length - 1)),
		end_y: round(y_coord(values[values.length - 1]!)),
		end_alpha: opacities[values.length - 1]!,
		dot_radius
	};
};
