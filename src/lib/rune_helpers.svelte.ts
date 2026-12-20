/**
 * Runs `fn` in an `$effect`, passing how many times the effect has run, counted from `initial`,
 * so the first run gets `initial + 1`. A caller that skips a run reads the signals it depends
 * on before returning, so the effect keeps tracking them.
 */
export const effect_with_count = (fn: (count: number) => void, initial = 0): void => {
	let count = initial;
	$effect(() => {
		fn(++count);
	});
};
