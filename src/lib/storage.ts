import { BROWSER } from 'esm-env';

// TODO more than just localStorage, maybe rework the module

/**
 * `localStorage`, or `null` on the server, or when the browser blocks storage, which makes reading
 * the global throw. A write can still throw, for example over the quota.
 */
export const get_local_storage = (): Storage | null => {
	if (!BROWSER) return null;
	try {
		return globalThis.localStorage;
	} catch (_) {
		return null;
	}
};

/**
 * Saves a value to `localStorage`, or removes the key when the value is `null` or `undefined`.
 * A write that fails, for example over the quota, also removes the key. Does nothing on the server,
 * or when the browser blocks storage.
 *
 * @param is_json - whether to store the value as JSON, needed for anything but a string
 */
export const save_to_storage = (key: string, value: any, is_json = false): void => {
	if (!BROWSER) return;
	if (value !== null && value !== undefined) {
		try {
			localStorage.setItem(key, is_json ? JSON.stringify(value) : value);
			return;
		} catch (_) {}
	}
	// blocked storage throws on any access
	try {
		localStorage.removeItem(key); // no value, or the write failed
	} catch (_) {}
};

/**
 * Loads a value from `localStorage`. The result is `null` when there's none, when it fails to
 * parse or `parse_fn` throws, on the server, and when the browser blocks storage.
 *
 * @param is_json - whether to parse the stored text as JSON, as it was saved
 * @param parse_fn - validates the value, returning `null` to reject it. Without it, the stored
 * value is returned as a `T` unchecked.
 */
export const load_from_storage = <T>(
	key: string,
	is_json = false,
	parse_fn?: (value: unknown) => T | null
): T | null => {
	if (!BROWSER) return null;
	try {
		const loaded = localStorage.getItem(key);
		if (loaded === null) return null;

		const value = is_json ? JSON.parse(loaded) : loaded;

		if (parse_fn) {
			return parse_fn(value);
		}

		return value;
	} catch (_) {
		return null;
	}
};
