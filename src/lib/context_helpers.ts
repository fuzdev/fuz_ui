import { getContext, setContext } from 'svelte';

// a function rather than a class, for the overloaded types

// TODO maybe remove `error_message`?

/**
 * A typed Svelte context with a key of its own. When no value is set, `get` throws and
 * `get_maybe` returns `undefined`. `null` counts as a value.
 *
 * With a `fallback`, `get` returns the result of a new call to it when no value is set, so two
 * components that call `get` don't share an object it creates. `set` without a value sets the
 * fallback's result, which the components below then share.
 */
export function create_context<T>(fallback: () => T): {
	get: () => T;
	set: (value?: T) => T;
};
export function create_context<T>(): {
	get: (error_message?: string) => T;
	get_maybe: () => T | undefined;
	set: (value: T) => T;
};
export function create_context<T>(fallback?: () => T): {
	get: (error_message?: string) => T;
	get_maybe: () => T | undefined;
	set: (value?: T) => T;
} {
	const key = Symbol();
	const get_maybe = () => {
		const value: T | undefined = getContext(key);
		// not `??`, which would replace a `null` value with the fallback
		return value === undefined ? fallback?.() : value;
	};
	return {
		get: (error_message?: string) => {
			const value = get_maybe();
			if (value === undefined) throw Error(error_message ?? 'context value is not set');
			return value;
		},
		get_maybe,
		// this is typesafe, so no runtime check:
		set: (value: T | undefined = fallback?.()) => setContext(key, value)!
	};
}
