import { theme_state_context, type ThemeState, type ThemeStateJson } from './theme_state.svelte.ts';

/**
 * The fallback of a theme input's bindable `value`, which stands for the field of the theme state
 * in context. In the browser, Svelte throws for a value bound as `undefined` only where the prop has a
 * fallback. With none, a pick would go to the site's theme state, and never to the owner.
 * It isn't `null`, since that would have to be in the prop's type. The API docs print its name as the
 * prop's default.
 *
 * @internal
 */
export const VALUE_FROM_THEME_STATE: any = Symbol('the value in `theme_state_context`');

/**
 * The value that a theme input shows and sets: its own `value` prop, or without one the field of
 * the theme state in context. Call it as the component initializes, since it reads the context.
 *
 * @param get_value - reads the prop, whose fallback is `VALUE_FROM_THEME_STATE`
 * @internal
 */
export const create_theme_input_value = <K extends keyof ThemeStateJson>(
	component_name: string,
	key: K,
	get_value: () => ThemeState[K],
	set_value: (value: ThemeState[K]) => void
): { current: ThemeState[K] } => {
	const get_theme_state = theme_state_context.get_maybe();

	// The server render doesn't throw for a value bound as `undefined`. It sets the owner's to the
	// prop's at the end, unless that's `undefined` too, so this keeps the fallback out of it.
	if (typeof window === 'undefined' && get_value() === VALUE_FROM_THEME_STATE) {
		set_value(undefined as any);
	}

	const is_absent = (value: unknown): boolean =>
		value === undefined || value === VALUE_FROM_THEME_STATE;

	const to_theme_state = (): ThemeState => {
		if (!get_theme_state) {
			throw Error(
				`\`${component_name}\` without a \`value\` requires \`theme_state_context\`, which \`ThemeRoot\` sets`
			);
		}
		return get_theme_state();
	};

	return {
		get current() {
			const value = get_value();
			return is_absent(value) ? to_theme_state()[key] : value;
		},
		set current(value) {
			if (is_absent(get_value())) {
				to_theme_state()[key] = value;
			} else {
				set_value(value);
			}
		}
	};
};
