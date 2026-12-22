/**
 * A Vite plugin that serves `virtual:pkg.json`, the project's `package.json` stripped to
 * the publish-safe fields in `pkg_json_keys`. Importing `package.json` itself would put the
 * whole file in the client bundle, with its `scripts` and dependencies.
 *
 * ```ts
 * // vite.config.ts
 * import {vite_plugin_pkg_json} from '@fuzdev/fuz_ui/vite_plugin_pkg_json.ts';
 * export default defineConfig({plugins: [vite_plugin_pkg_json(), sveltekit()]});
 * ```
 *
 * `library_json_from_modules` joins the result with the modules of `virtual:svelte-docinfo`
 * into a `LibraryJson`. It strips the fields again, so to serve more of them, give it and
 * the plugin the same `keys`, and declare them in the ambient type of `virtual:pkg.json`:
 *
 * ```ts
 * // src/routes/pkg_json_keys.ts
 * import {pkg_json_keys} from '@fuzdev/fuz_util/pkg_json.ts';
 * export const pkg_json_keys_custom = [...pkg_json_keys, 'keywords'] as const;
 *
 * // vite.config.ts
 * vite_plugin_pkg_json({keys: pkg_json_keys_custom});
 *
 * // src/routes/library.ts
 * library_json_from_modules(pkg_json, modules, pkg_json_keys_custom);
 * ```
 *
 * @module
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Plugin, Rollup } from 'vite';
import type { PackageJson } from '@fuzdev/fuz_util/package_json.ts';
import { pkg_json_from_package_json, pkg_json_keys } from '@fuzdev/fuz_util/pkg_json.ts';

const VIRTUAL_ID = 'virtual:pkg.json';
/**
 * The `\0` prefix is Rollup's convention for a virtual module's id, which keeps other
 * plugins off it. The id must end in `.json`, so that Vite's own JSON plugin turns the JSON
 * text `load` returns into a module.
 */
const RESOLVED_VIRTUAL_ID = '\0virtual:pkg.json';

export interface VitePluginPkgJsonOptions {
	/**
	 * The `package.json` fields to serve. Pass a wider list than the default to
	 * `library_json_from_modules` too, or it strips the extra fields.
	 *
	 * @default pkg_json_keys
	 */
	keys?: ReadonlyArray<keyof PackageJson>;
}

/** Creates the plugin that serves `virtual:pkg.json`. */
export const vite_plugin_pkg_json = (options: VitePluginPkgJsonOptions = {}): Plugin => {
	const { keys = pkg_json_keys } = options;
	let root = '';
	let is_dev = false;
	/** Curated JSON cached for build; left `null` in dev so `load` re-reads. */
	let cached: string | null = null;

	/**
	 * Reads `package.json` and returns its `keys` fields as JSON text. Reports a missing or
	 * malformed file through `ctx.error`, which throws.
	 */
	const read_curated = (ctx: Rollup.PluginContext): string => {
		const package_json_path = join(root, 'package.json');
		ctx.addWatchFile(package_json_path); // re-emit when package.json changes
		let raw: PackageJson;
		try {
			raw = JSON.parse(readFileSync(package_json_path, 'utf8')) as PackageJson;
		} catch (err) {
			// ctx.error throws, so this never returns
			return ctx.error(
				`vite_plugin_pkg_json: failed to read or parse ${package_json_path}: ${
					(err as Error).message
				}`
			);
		}
		if (raw.name === undefined) {
			ctx.warn(`vite_plugin_pkg_json: ${package_json_path} has no "name" field`);
		}
		return JSON.stringify(pkg_json_from_package_json(raw, keys));
	};

	return {
		name: 'vite-plugin-pkg-json',
		// Resolve the virtual id before other plugins claim it.
		enforce: 'pre',
		configResolved(config) {
			root = config.root;
			is_dev = config.command === 'serve';
		},
		buildStart() {
			// Read package.json once up front so a missing or malformed file fails
			// immediately — at build start, or at dev-server startup — rather than
			// only when something first imports the virtual module. In build the
			// result is cached for `load`; in dev `load` re-reads each time so edits
			// to package.json propagate through the `addWatchFile`-driven reload.
			const curated = read_curated(this);
			if (!is_dev) cached = curated;
		},
		resolveId(id) {
			if (id === VIRTUAL_ID) return RESOLVED_VIRTUAL_ID;
			return undefined;
		},
		load(id) {
			if (id !== RESOLVED_VIRTUAL_ID) return undefined;
			return cached ?? read_curated(this);
		}
	};
};
