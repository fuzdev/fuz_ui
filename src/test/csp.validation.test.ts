import { test, assert, describe } from 'vitest';

import {
	create_csp_directives,
	parse_csp_directive,
	csp_directive_specs,
	csp_directive_spec_by_name,
	type CreateCspDirectivesOptions,
	type CspDirectives
} from '#lib/csp.ts';
import { src } from './csp_test_helpers.ts';

const A = src('a.fuz.dev');

describe('parse_csp_directive', () => {
	test('accepts valid directive names', () => {
		assert.strictEqual(parse_csp_directive('default-src'), 'default-src');
		assert.strictEqual(parse_csp_directive('script-src'), 'script-src');
		assert.strictEqual(parse_csp_directive('img-src'), 'img-src');
		assert.strictEqual(parse_csp_directive('style-src'), 'style-src');
		assert.strictEqual(parse_csp_directive('connect-src'), 'connect-src');
		assert.strictEqual(
			parse_csp_directive('upgrade-insecure-requests'),
			'upgrade-insecure-requests'
		);
	});

	test('returns null for invalid directive names', () => {
		assert.strictEqual(parse_csp_directive('invalid-src'), null);
		assert.strictEqual(parse_csp_directive('script'), null);
		assert.strictEqual(parse_csp_directive('SCRIPT-SRC'), null);
		assert.strictEqual(parse_csp_directive('script_src'), null);
		assert.strictEqual(parse_csp_directive(''), null);
	});

	test('returns null for non-string types', () => {
		assert.strictEqual(parse_csp_directive(undefined), null);
		assert.strictEqual(parse_csp_directive(null), null);
		assert.strictEqual(parse_csp_directive(123), null);
		assert.strictEqual(parse_csp_directive({}), null);
		assert.strictEqual(parse_csp_directive([]), null);
		assert.strictEqual(parse_csp_directive(true), null);
	});

	test('validates all known directives', () => {
		for (const spec of csp_directive_specs) {
			assert.strictEqual(
				parse_csp_directive(spec.name),
				spec.name,
				`${spec.name} should be a valid directive`
			);
		}
	});
});

describe('error handling', () => {
	test('throws on invalid directive in replace_defaults', () => {
		assert.throws(
			() =>
				create_csp_directives({
					replace_defaults: { 'invalid-directive': ['self'] } as any
				}),
			/Invalid directive in options.replace_defaults/
		);
	});

	test('throws on invalid directive in extend', () => {
		assert.throws(
			() =>
				create_csp_directives({
					extend: [{ 'invalid-directive': ['self'] as any }]
				}),
			/Invalid directive in options.extend/
		);
	});

	test('throws on invalid directive in overrides', () => {
		assert.throws(
			() =>
				create_csp_directives({
					overrides: { 'invalid-directive': ['self'] } as any
				}),
			/Invalid directive in options.overrides/
		);
	});

	test('error message includes the invalid directive name', () => {
		try {
			create_csp_directives({
				overrides: { 'my-bad-directive': ['self'] } as any
			});
		} catch (error: any) {
			assert.include(error.message, 'my-bad-directive');
			assert.include(error.message, 'options.overrides');
			return;
		}
		assert.fail('should have thrown');
	});

	test('error message identifies extend as the source', () => {
		try {
			create_csp_directives({
				extend: [{ 'my-bad-directive': [A] as any }]
			});
		} catch (error: any) {
			assert.include(error.message, 'my-bad-directive');
			assert.include(error.message, 'options.extend');
			return;
		}
		assert.fail('should have thrown');
	});
});

describe('immutability', () => {
	test('modifying returned directives does not affect the library defaults', () => {
		const csp1 = create_csp_directives();
		const csp2 = create_csp_directives();

		csp1['script-src']!.push(src('https://modified.fuz.dev'));

		assert.notInclude(
			csp2['script-src']! as Array<any>,
			src('https://modified.fuz.dev'),
			'arrays are independent between calls'
		);
	});
});

describe('stage-4 output validation', () => {
	test('overrides setting empty array throws', () => {
		// A directive with no sources blocks everything, as `['none']` does (CSP Level 3
		// editor's draft, "Does request match source list?"), so an empty array is refused
		// in favor of saying `['none']`. Stage 4 catches it from every option.
		assert.throws(
			() => create_csp_directives({ overrides: { 'img-src': [] } }),
			/has an empty array/
		);
	});

	test('replace_defaults with empty array throws', () => {
		assert.throws(
			() => create_csp_directives({ replace_defaults: { 'img-src': [] } }),
			/has an empty array/
		);
	});

	test('the empty array error suggests `none` only where it is a value', () => {
		const to_message = (directive: 'img-src' | 'report-to' | 'require-trusted-types-for') => {
			try {
				create_csp_directives({ overrides: { [directive]: [] } });
			} catch (error) {
				return (error as Error).message;
			}
			throw new Error('expected an error');
		};
		assert.include(to_message('img-src'), "Use ['none']");
		for (const directive of ['report-to', 'require-trusted-types-for'] as const) {
			assert.strictEqual(
				to_message(directive),
				`Directive '${directive}' has an empty array. Omit the directive instead.`
			);
		}
	});

	test('an empty array is kept for the directives it makes strictest', () => {
		// An empty `sandbox` applies every restriction, and an empty `trusted-types` allows no
		// policy (the HTML and Trusted Types specs).
		const strictest = { sandbox: [], 'trusted-types': [] };
		assert.deepEqual(
			create_csp_directives({ replace_defaults: {}, overrides: strictest }),
			strictest
		);
		assert.deepEqual(create_csp_directives({ replace_defaults: strictest }), strictest);
	});

	test('`unsafe-inline` beside a hash in script-src-elem throws', () => {
		assert.throws(
			() => create_csp_directives({ extend: [{ 'script-src-elem': ['unsafe-inline'] }] }),
			/Directive 'script-src-elem' has 'unsafe-inline' alongside a hash/
		);
		for (const hash of ['sha256-a', 'sha384-a', 'sha512-a'] as const) {
			assert.throws(
				() => create_csp_directives({ overrides: { 'script-src-elem': [hash, 'unsafe-inline'] } }),
				/Directive 'script-src-elem' has 'unsafe-inline' alongside a hash/
			);
		}
	});

	// The directive that governs inline scripts is the first present of `script-src-elem`,
	// `script-src`, and `default-src`.
	test.each<[string, string, CreateCspDirectivesOptions]>([
		[
			'script-src',
			'script-src without script-src-elem',
			{ replace_defaults: { 'script-src': ['self', 'unsafe-inline', 'sha256-a'] } }
		],
		[
			'script-src',
			'script-src with script-src-elem removed',
			{
				extend: [{ 'script-src': ['unsafe-inline'] }],
				overrides: { 'script-src-elem': null }
			}
		],
		[
			'default-src',
			'default-src alone',
			{ replace_defaults: { 'default-src': ['self', 'unsafe-inline', 'sha256-a'] } }
		],
		[
			'script-src-elem',
			'script-src-elem with a nonce',
			{ overrides: { 'script-src-elem': ['self', 'unsafe-inline', 'nonce-a'] } }
		]
	])('`unsafe-inline` beside a hash or nonce throws for %s: %s', (directive, _, options) => {
		assert.throws(
			() => create_csp_directives(options),
			`Directive '${directive}' has 'unsafe-inline' alongside a hash or nonce`
		);
	});

	test('`unsafe-inline` beside a hash is kept with `strict-dynamic`', () => {
		// SvelteKit adds its own script's hash or nonce beside `strict-dynamic`.
		const directives: CspDirectives = {
			'script-src': ['strict-dynamic', 'unsafe-inline', 'sha256-a']
		};
		assert.deepEqual(create_csp_directives({ replace_defaults: directives }), directives);
	});

	test('`unsafe-inline` beside a hash is kept where another directive governs scripts', () => {
		const csp = create_csp_directives({ extend: [{ 'script-src': ['unsafe-inline'] }] });
		assert.include(csp['script-src']!, 'unsafe-inline');
	});

	test('`unsafe-inline` without a hash in script-src-elem is kept', () => {
		const csp = create_csp_directives({
			overrides: { 'script-src-elem': ['self', 'unsafe-inline'] }
		});
		assert.deepEqual(csp['script-src-elem'], ['self', 'unsafe-inline']);
	});

	test('overrides producing `none` alongside other tokens throws', () => {
		assert.throws(
			() =>
				create_csp_directives({
					overrides: {
						'script-src': ['none', 'self', A] as any
					}
				}),
			/'none' alongside other tokens/
		);
	});

	test('replace_defaults producing `none` alongside other tokens throws', () => {
		assert.throws(
			() =>
				create_csp_directives({
					replace_defaults: {
						'script-src': ['none', 'self']
					}
				}),
			/'none' alongside other tokens/
		);
	});

	test('extend producing `none` alongside other tokens throws', () => {
		// Stage 2 only blocks extending a directive whose *current* value is exactly ['none'];
		// if the user pre-seeds with non-`none` and then extends with `'none'`, stage 4 catches
		// the resulting `['self', 'none']`.
		assert.throws(
			() =>
				create_csp_directives({
					replace_defaults: { 'img-src': ['self'] },
					extend: [{ 'img-src': ['none'] }]
				}),
			/'none' alongside other tokens/
		);
	});

	test('non-array, non-boolean value via replace_defaults throws', () => {
		// Stage 2 (extend) already threw on non-array, but stages 1 and 3 forwarded the value
		// to stage 4, where the array-only validation skipped it. Stage 4 now catches
		// `as any` escapes uniformly across all three stages.
		assert.throws(
			() =>
				create_csp_directives({
					replace_defaults: { 'img-src': 'self' as any }
				}),
			/Directive 'img-src' has an invalid value: expected an array of sources or a boolean, got string/
		);
	});

	test('non-array, non-boolean value via overrides throws', () => {
		assert.throws(
			() =>
				create_csp_directives({
					overrides: { 'img-src': 'self' as any }
				}),
			/Directive 'img-src' has an invalid value: expected an array of sources or a boolean, got string/
		);
	});

	test('non-array, non-boolean value (number) via replace_defaults throws', () => {
		assert.throws(
			() =>
				create_csp_directives({
					replace_defaults: { 'img-src': 42 as any }
				}),
			/expected an array of sources or a boolean, got number/
		);
	});

	test('non-array, non-boolean value (number) via overrides throws', () => {
		assert.throws(
			() =>
				create_csp_directives({
					overrides: { 'img-src': 42 as any }
				}),
			/expected an array of sources or a boolean, got number/
		);
	});

	test('non-string source element via overrides throws', () => {
		// The `CspSource` template-string type gates this at the type layer, but `as any`
		// callers can slip non-strings through. A non-string source would render as
		// `undefined` / `[object Object]` in the emitted CSP header.
		assert.throws(
			() =>
				create_csp_directives({
					overrides: { 'img-src': ['self', undefined as any, 'data:'] }
				}),
			/Directive 'img-src' has a non-string source at index 1: got undefined/
		);
	});

	test('non-string source element (null) via replace_defaults throws', () => {
		assert.throws(
			() =>
				create_csp_directives({
					replace_defaults: { 'img-src': ['self', null as any] }
				}),
			/Directive 'img-src' has a non-string source at index 1: got null/
		);
	});

	test('non-string source element via extend (after dedup) throws', () => {
		assert.throws(
			() =>
				create_csp_directives({
					replace_defaults: { 'img-src': ['self'] },
					extend: [{ 'img-src': [42 as any] }]
				}),
			/Directive 'img-src' has a non-string source at index \d+: got number/
		);
	});
});

describe('boolean directive pass-through', () => {
	test('overrides preserves boolean true', () => {
		const csp = create_csp_directives({
			overrides: { 'upgrade-insecure-requests': true }
		});
		assert.strictEqual(csp['upgrade-insecure-requests'], true);
	});
});

describe('directive specs structure', () => {
	// Fallback-relationship checks live in csp.fallback.test.ts; these tests cover only the
	// shape of the spec data and the lookup map — concerns that don't fit fallback semantics.
	test('all specs have valid structure', () => {
		for (const spec of csp_directive_specs) {
			assert.ok(spec.name, `spec should have a name`);
			assert.strictEqual(typeof spec.name, 'string', `spec name should be a string`);

			assert.ok(
				Array.isArray(spec.fallback) || spec.fallback === null,
				`${spec.name} fallback should be array or null`
			);

			assert.ok(
				spec.fallback_of === null || Array.isArray(spec.fallback_of),
				`${spec.name} fallback_of should be array or null`
			);
		}
	});

	test('csp_directive_spec_by_name Map is correctly populated', () => {
		assert.strictEqual(csp_directive_spec_by_name.size, csp_directive_specs.length);

		for (const spec of csp_directive_specs) {
			assert.ok(csp_directive_spec_by_name.has(spec.name));
			assert.strictEqual(csp_directive_spec_by_name.get(spec.name), spec);
		}
	});

	test('all known directives are present', () => {
		const expected_directives = [
			'default-src',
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
			'frame-ancestors',
			'form-action',
			'worker-src',
			'object-src',
			'base-uri',
			'upgrade-insecure-requests',
			'report-to',
			'require-trusted-types-for',
			'trusted-types',
			'sandbox'
		];

		for (const directive of expected_directives) {
			assert.ok(csp_directive_spec_by_name.has(directive as any));
		}
	});
});
