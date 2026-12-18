import type { Defined } from '@fuzdev/fuz_util/types.ts';

// TODO schemas with fuz_schema

/**
 * A map of sources per directive, the shape of an `extend` entry.
 * Leaves out boolean directives like `upgrade-insecure-requests`, which can't be appended to.
 */
export type CspDirectiveSourcesMap = {
	[K in CspDirective as CspDirectives[K] extends ReadonlyArray<any> ? K : never]?: CspDirectives[K];
};

/**
 * Options for `create_csp_directives`, applied as three stages in order:
 * 1. `replace_defaults` sets the starting state, `csp_directive_value_defaults` when omitted.
 * 2. `extend` appends sources per directive, its entries applied left to right.
 * 3. `overrides` replaces or removes directives as the last step.
 */
export interface CreateCspDirectivesOptions {
	/**
	 * The starting value of each directive, replacing the library defaults.
	 *
	 * - Omitted: `csp_directive_value_defaults`.
	 * - Given: exactly the directives listed. One not listed is **absent**, including
	 *   security defaults like `default-src: ['none']`. To change one directive and keep
	 *   the rest, use `extend` (append) or `overrides` (replace) instead.
	 * - `{}`: no directives.
	 *
	 * `null` throws, for the option and for any key in it: omit the option for the library
	 * defaults, pass `{}` to start blank, or remove one directive with `overrides`.
	 * A key set to `undefined` is skipped.
	 */
	replace_defaults?: typeof csp_directive_value_defaults;

	/**
	 * Sources to append per directive. Entries apply left to right, each appending to the
	 * result of `replace_defaults` and the entries before it, and a source listed twice
	 * appears once.
	 *
	 * Only directives with array values can be extended: the type excludes boolean ones like
	 * `upgrade-insecure-requests`. Adding sources to a directive whose value is `['none']`
	 * throws. Put them in `overrides` instead, or start from your own `replace_defaults`.
	 *
	 * A key set to `undefined` is skipped, so `{'connect-src': is_prod ? [API_URL] : undefined}`
	 * works. A key set to `null` throws: `extend` only appends, and `overrides: {'X': null}`
	 * removes a directive.
	 */
	extend?: ReadonlyArray<CspDirectiveSourcesMap>;

	/**
	 * Replaces or removes directives as the last step, so it wins over `replace_defaults`
	 * and `extend`. `null` removes a directive from the output.
	 *
	 * A key set to `undefined` is skipped, unlike `null`.
	 */
	overrides?: {
		[K in CspDirective]?: CspDirectiveValue<K> | null;
	};
}

/**
 * Builds the directives for SvelteKit's `csp.directives` option, passed to `sveltekit()`.
 * Rendering them to a header is SvelteKit's.
 *
 * Restrictive by default: allow more with `extend` (append) or `overrides` (replace).
 * A call reads as an audit log, since each source added is named on the directive it
 * applies to and nothing spreads to other directives. The library defaults apply unless
 * `replace_defaults` replaces them.
 *
 * It checks its options and its result, and throws when:
 * - a key isn't a known directive
 * - `extend` names a directive whose value is `['none']`
 * - `replace_defaults` is `null` or has a `null` value
 * - `extend` has a `null` value, since removing is for `overrides`
 * - an `extend` entry isn't an object
 * - the result has `'none'` beside other sources, an empty array (use `['none']` to
 *   forbid all), or a source that isn't a string
 *
 * A key set to `undefined` is skipped in all three options.
 *
 * @throws Error if the options or the result fail a check above
 */
export const create_csp_directives = (options: CreateCspDirectivesOptions = {}): CspDirectives => {
	const { replace_defaults = csp_directive_value_defaults, extend, overrides } = options;

	if (replace_defaults === null) {
		throw new Error(
			`Invalid value 'null' for options.replace_defaults. ` +
				`Omit the option to use library defaults, or pass {} to start with no directives.`
		);
	}

	const directives: CspDirectives = {};

	// `Object.entries` widens to `[string, unknown]` and TS can't re-narrow per-key, so
	// writes via the validated `directive` need a single trusted-bridge cast — kept inside
	// this helper so the call sites stay free of type assertions. Clones arrays so callers
	// don't have to worry about user-supplied arrays leaking into the output.
	const assign = (directive: CspDirective, value: unknown): void => {
		(directives as Record<CspDirective, unknown>)[directive] = Array.isArray(value)
			? [...value]
			: value;
	};

	// Stage 1: starting state from `replace_defaults`.
	// `{}` starts blank — every directive must come from `extend`/`overrides`.
	for_each_directive(replace_defaults, 'replace_defaults', (directive, value) => {
		if (value === null) {
			throw new Error(
				`Invalid value 'null' for directive '${directive}' in options.replace_defaults. ` +
					`Omit the key instead, or use \`overrides: { '${directive}': null }\` to remove.`
			);
		}

		if (value === undefined) return;
		assign(directive, value);
	});

	// Stage 2: append sources per layer in `extend`.
	if (extend?.length) {
		for (const layer of extend) {
			for_each_directive(layer, 'extend', (directive, value) => {
				// `undefined` is treated as omitted, matching `replace_defaults`/`overrides`.
				// Lets callers write `{'connect-src': cond ? [API] : undefined}` naturally.
				if (value === undefined) return;
				// `null` is meaningful enough to deserve its own error — users reaching for null
				// in extend almost always want removal, which lives on `overrides`.
				if (value === null) {
					throw new Error(
						`Cannot extend directive '${directive}' with null. ` +
							`extend can only append sources — to remove a directive from the output, ` +
							`use \`overrides: { '${directive}': null }\`.`
					);
				}
				if (!Array.isArray(value)) {
					throw new Error(
						`Cannot extend directive '${directive}': value must be an array of sources, got ${typeof value}.`
					);
				}
				if (!value.length) return;
				const current = directives[directive];
				if (is_none(current)) {
					// `['none']` onto `['none']` changes nothing
					if (value.every((v) => v === 'none')) return;
					throw new Error(
						`Cannot extend directive '${directive}' while its value is ['none']. ` +
							`Move its sources from extend into \`overrides: { '${directive}': [...] }\`. ` +
							`An overrides entry beside this extend doesn't prevent the error, ` +
							`because extend runs before overrides.`
					);
				}
				if (current === undefined) {
					assign(directive, [...new Set(value)]);
				} else if (Array.isArray(current)) {
					assign(directive, [...new Set([...current, ...value])]);
				} else {
					throw new Error(`Cannot extend directive '${directive}': it has a non-array value.`);
				}
			});
		}
	}

	// Stage 3: final-pass `overrides` — replace value or remove key.
	if (overrides) {
		for_each_directive(overrides, 'overrides', (directive, value) => {
			if (value === null) {
				delete directives[directive]; // eslint-disable-line @typescript-eslint/no-dynamic-delete
			} else if (value !== undefined) {
				assign(directive, value);
			}
		});
	}

	// Stage 4: check the result. An empty array blocks everything and `'none'` beside other
	// sources blocks nothing, so each says something other than what it looks like.
	for (const [key, value] of Object.entries(directives)) {
		if (typeof value === 'boolean') continue;
		if (!Array.isArray(value)) {
			throw new Error(
				`Directive '${key}' has an invalid value: expected an array of sources or a boolean, ` +
					`got ${value === null ? 'null' : typeof value}.`
			);
		}
		if (value.length === 0) {
			throw new Error(
				`Directive '${key}' has an empty array. ` +
					`Use ['none'] to forbid all sources, or omit the directive entirely.`
			);
		}
		// Element-level type check — the `CspSource` template-string type gates this at the
		// type layer, but `as any` callers can slip non-strings through. A non-string source
		// would render as `undefined` / `[object Object]` in the emitted CSP header.
		for (let i = 0; i < value.length; i++) {
			const v = (value as Array<unknown>)[i];
			if (typeof v !== 'string') {
				throw new Error(
					`Directive '${key}' has a non-string source at index ${i}: got ${
						v === null ? 'null' : typeof v
					}.`
				);
			}
		}
		if (value.length > 1 && (value as Array<unknown>).includes('none')) {
			throw new Error(
				`Directive '${key}' has 'none' alongside other tokens (${value.join(', ')}). ` +
					`'none' must appear alone in CSP.`
			);
		}
	}

	return directives;
};

export type CspDirective = keyof CspDirectives;

export const parse_csp_directive = (directive: unknown): CspDirective | null =>
	typeof directive === 'string' && csp_directive_spec_by_name.has(directive as CspDirective)
		? (directive as CspDirective)
		: null;

export type CspDirectiveValue<T extends CspDirective> = Defined<CspDirectives[T]>;

const is_none = (value: unknown): boolean =>
	Array.isArray(value) && value.length === 1 && value[0] === 'none';

/**
 * Iterate over a per-directive options map, validating that every key is a known directive.
 * Throws if any key fails to parse as a `CspDirective`, mentioning `source_label` so the
 * error pinpoints which option (`replace_defaults`, `extend`, or `overrides`) was bad.
 *
 * Also guards against non-object `source` values (e.g. `extend: [undefined]`, `extend: ['oops']`)
 * so callers get a friendly library error instead of a cryptic native `TypeError` from
 * `Object.entries`.
 */
const for_each_directive = <V>(
	source: Record<string, V>,
	source_label: 'replace_defaults' | 'extend' | 'overrides',
	fn: (directive: CspDirective, value: V) => void
): void => {
	if (source === null || typeof source !== 'object') {
		const got = source === null ? 'null' : typeof source;
		throw new Error(`Invalid entry in options.${source_label}: expected an object, got ${got}.`);
	}
	for (const [key, value] of Object.entries(source)) {
		const directive = parse_csp_directive(key);
		if (directive === null) {
			throw new Error(`Invalid directive in options.${source_label}: ${key}`);
		}
		fn(directive, value);
	}
};

/**
 * The exact body of the color-scheme loader `<script>` in `app.html`, the inline script
 * `COLOR_SCHEME_SCRIPT_HASH` admits.
 *
 * The loader has to run before first paint to avoid a flash of the wrong scheme, so it is inline
 * rather than a render-blocking `src`, and CSP admits it by hash. That makes its bytes
 * load-bearing: whitespace, quoting, and trailing commas all move the hash, so a formatter that
 * reflows `app.html` breaks the theme on every cold load with nothing but a console violation to
 * show for it. Consumers can guard their own `app.html` against this constant.
 */
export const COLOR_SCHEME_SCRIPT = `
			document.documentElement.classList.add(
				((c) =>
					c === 'dark' || (c !== 'light' && matchMedia('(prefers-color-scheme:dark)').matches)
						? 'dark'
						: 'light')(localStorage.getItem('fuz:color-scheme'))
			);
		`;

/**
 * The `sha256-` CSP source for `COLOR_SCHEME_SCRIPT`, carried by the `script-src` and
 * `script-src-elem` defaults so the loader runs under the library CSP.
 *
 * Regenerate after any edit to `COLOR_SCHEME_SCRIPT` — `src/test/csp.color_scheme.test.ts`
 * reports the expected value when the two disagree.
 */
export const COLOR_SCHEME_SCRIPT_HASH = 'sha256-CkhymyixntvSTuePGizI3BFtnRFlWWg95YBmBOCFxfY=';

/**
 * The library defaults: the directives set when `replace_defaults` is omitted.
 * Safety comes first. Media and styles are looser, relying on the other directives for
 * defense in depth. WASM compilation is allowed (`'wasm-unsafe-eval'` on `script-src` and
 * `worker-src`) and `eval` is not.
 *
 * `report-to`, `require-trusted-types-for`, `trusted-types`, and `sandbox` have no default,
 * on purpose. Set one with `extend`, `overrides`, or your own `replace_defaults`.
 */
export const csp_directive_value_defaults: Partial<{
	[K in CspDirective]: CspDirectiveValue<K>;
}> = {
	'default-src': ['none'],
	// `'wasm-unsafe-eval'` permits WASM compile/instantiate only — `eval` and `new Function`
	// remain blocked. Needed for `@fuzdev/fuz_util/hash_blake3` and any other WASM in the page.
	// Pre-2022 browsers ignore the keyword and block WASM; if you need them, override with `'unsafe-eval'`.
	'script-src': ['self', 'wasm-unsafe-eval', COLOR_SCHEME_SCRIPT_HASH],
	'script-src-elem': ['self', COLOR_SCHEME_SCRIPT_HASH], // Block script elements except for self and the color scheme loader (WASM compile is gated by script-src, not script-src-elem)
	'script-src-attr': ['none'], // Block scripts in HTML attributes
	'style-src': ['self', 'unsafe-inline'], // Main style directive (uses unsafe-inline but network connections are disallowed by other directives)
	'style-src-elem': ['self', 'unsafe-inline'], // Style elements (standalone stylesheets)
	'style-src-attr': ['unsafe-inline'], // Style attributes
	'img-src': ['self', 'data:', 'blob:', 'filesystem:'], // Images
	'media-src': ['self', 'data:', 'blob:', 'mediastream:', 'filesystem:'], // Audio/video
	'font-src': ['self', 'data:'], // Fonts
	'manifest-src': ['self'], // Web app manifests
	'child-src': ['none'], // Not trusted, extends default-src so worker-src and frame-src are additionally blocked
	'connect-src': ['self'], // Fetch, WebSockets
	'frame-src': ['self'], // Frames/iframes
	'frame-ancestors': ['self'], // Control what can embed this page
	'form-action': ['self'], // Form submission targets
	// `'wasm-unsafe-eval'` mirrors the script-src allowance so WASM compiled inside a Web Worker also works.
	'worker-src': ['self', 'blob:', 'wasm-unsafe-eval'], // Web workers
	'object-src': ['none'], // Block plugins (Flash, Java, etc.)
	'base-uri': ['none'], // Prevent base tag hijacking
	'upgrade-insecure-requests': true // Upgrade http to https
};

export interface CspDirectiveSpec {
	name: CspDirective;
	/** The directives a browser reads in this one's place when it's absent, nearest first. */
	fallback: Array<CspDirective> | null;
	/** The directives that fall back to this one. */
	fallback_of: Array<CspDirective> | null;
}

/**
 * Data about each CSP directive: its name and its fallbacks in both directions.
 * Deprecated directives are left out on purpose. A newer one that's missing is a bug.
 *
 * The fallbacks of `frame-src`, `worker-src`, and the `-elem` and `-attr` directives follow
 * the fallback lists in the CSP Level 3 editor's draft.
 *
 * @see https://w3c.github.io/webappsec-csp/#directive-fallback-list
 * @see https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy
 */
export const csp_directive_specs: Array<CspDirectiveSpec> = [
	{
		name: 'default-src',
		fallback: null,
		fallback_of: [
			'script-src',
			'script-src-elem',
			'script-src-attr',
			'style-src',
			'style-src-elem',
			'style-src-attr',
			'img-src',
			'media-src',
			'font-src',
			'manifest-src',
			'child-src',
			'connect-src',
			'frame-src',
			'worker-src',
			'object-src'
		]
	},
	{
		name: 'script-src',
		fallback: ['default-src'],
		fallback_of: ['script-src-elem', 'script-src-attr', 'worker-src']
	},
	{
		name: 'script-src-elem',
		fallback: ['script-src', 'default-src'],
		fallback_of: null
	},
	{
		name: 'script-src-attr',
		fallback: ['script-src', 'default-src'],
		fallback_of: null
	},
	{
		name: 'style-src',
		fallback: ['default-src'],
		fallback_of: ['style-src-elem', 'style-src-attr']
	},
	{
		name: 'style-src-elem',
		fallback: ['style-src', 'default-src'],
		fallback_of: null
	},
	{
		name: 'style-src-attr',
		fallback: ['style-src', 'default-src'],
		fallback_of: null
	},
	{
		name: 'img-src',
		fallback: ['default-src'],
		fallback_of: null
	},
	{
		name: 'media-src',
		fallback: ['default-src'],
		fallback_of: null
	},
	{
		name: 'font-src',
		fallback: ['default-src'],
		fallback_of: null
	},
	{
		name: 'manifest-src',
		fallback: ['default-src'],
		fallback_of: null
	},
	{
		name: 'child-src',
		fallback: ['default-src'],
		fallback_of: ['frame-src', 'worker-src']
	},
	{
		name: 'connect-src',
		fallback: ['default-src'],
		fallback_of: null
	},
	{
		name: 'frame-src',
		fallback: ['child-src', 'default-src'],
		fallback_of: null
	},
	{
		name: 'frame-ancestors',
		fallback: null,
		fallback_of: null
	},
	{
		name: 'form-action',
		fallback: null,
		fallback_of: null
	},
	{
		name: 'worker-src',
		fallback: ['child-src', 'script-src', 'default-src'],
		fallback_of: null
	},
	{
		name: 'object-src',
		fallback: ['default-src'],
		fallback_of: null
	},
	{
		name: 'base-uri',
		fallback: null,
		fallback_of: null
	},
	{
		name: 'upgrade-insecure-requests',
		fallback: null,
		fallback_of: null
	},
	{
		name: 'report-to',
		fallback: null,
		fallback_of: null
	},
	{
		name: 'require-trusted-types-for',
		fallback: null,
		fallback_of: null
	},
	{
		name: 'trusted-types',
		fallback: null,
		fallback_of: null
	},
	{
		name: 'sandbox',
		fallback: null,
		fallback_of: null
	}
];

export const csp_directive_spec_by_name: Map<CspDirective, CspDirectiveSpec> = new Map(
	csp_directive_specs.map((s) => [s.name, s])
);

// CSP types from SvelteKit, adapted with changes from @sveltejs/kit/src/types/private.d.ts
//
// Based on https://github.com/sveltejs/kit/blob/main/packages/kit/src/types/private.d.ts
//
// Based on https://github.com/josh-hemphill/csp-typed-directives/blob/latest/src/csp.types.ts
//
// MIT License
//
// Copyright (c) 2021-present, Joshua Hemphill
// Copyright (c) 2021, Tecnico Corporation
//
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in all
// copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
// SOFTWARE.
export type CspActionSource = 'strict-dynamic' | 'report-sample';
export type CspBaseSource =
	'self' | 'unsafe-eval' | 'unsafe-hashes' | 'unsafe-inline' | 'wasm-unsafe-eval' | 'none';
export type CspCryptoSource = `${'nonce' | 'sha256' | 'sha384' | 'sha512'}-${string}`;
export type CspFrameSource = CspHostSource | CspSchemeSource | 'self' | 'none';
export type CspHostNameScheme = `${string}.${string}` | 'localhost';
export type CspHostSource = `${CspHostProtocolSchemes}${CspHostNameScheme}${CspPortScheme}`;
export type CspHostProtocolSchemes = `${string}://` | '';
export type CspPortScheme = `:${number}` | '' | ':*';
export type CspSchemeSource =
	'http:' | 'https:' | 'data:' | 'mediastream:' | 'blob:' | 'filesystem:';
export type CspSource = CspHostSource | CspSchemeSource | CspCryptoSource | CspBaseSource;
export type CspSources = Array<CspSource>;

export interface CspDirectives {
	'default-src'?: Array<CspSource | CspActionSource>;
	'script-src'?: Array<CspSource | CspActionSource>;
	'script-src-elem'?: CspSources;
	'script-src-attr'?: CspSources;
	'style-src'?: Array<CspSource | CspActionSource>;
	'style-src-elem'?: CspSources;
	'style-src-attr'?: CspSources;
	'img-src'?: CspSources;
	'media-src'?: CspSources;
	'font-src'?: CspSources;
	'manifest-src'?: CspSources;
	'child-src'?: CspSources;
	'connect-src'?: CspSources;
	'frame-src'?: CspSources;
	'frame-ancestors'?: Array<CspFrameSource>;
	'form-action'?: Array<CspSource | CspActionSource>;
	'worker-src'?: CspSources;
	'object-src'?: CspSources;
	'base-uri'?: Array<CspSource | CspActionSource>;
	'upgrade-insecure-requests'?: boolean;
	'report-to'?: Array<string>;
	'require-trusted-types-for'?: Array<'script'>;
	'trusted-types'?: Array<'none' | 'allow-duplicates' | '*' | string>; // eslint-disable-line @typescript-eslint/no-redundant-type-constituents
	sandbox?: Array<
		| 'allow-downloads-without-user-activation'
		| 'allow-forms'
		| 'allow-modals'
		| 'allow-orientation-lock'
		| 'allow-pointer-lock'
		| 'allow-popups'
		| 'allow-popups-to-escape-sandbox'
		| 'allow-presentation'
		| 'allow-same-origin'
		| 'allow-scripts'
		| 'allow-storage-access-by-user-activation'
		| 'allow-top-navigation'
		| 'allow-top-navigation-by-user-activation'
	>;
}
