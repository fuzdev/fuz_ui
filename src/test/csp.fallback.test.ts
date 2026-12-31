import { test, assert, describe } from 'vitest';

import { csp_directive_specs, csp_directive_spec_by_name, type CspDirective } from '#lib/csp.ts';

// `csp_directive_specs` is consumed by the fuz_ui docs page (src/routes/docs/csp/+page.svelte).
// These tests protect that public metadata: structural soundness, absence of cycles, and
// agreement with the spec's fallback lists for the directives it gives one.

describe('directive spec fallback relationships', () => {
	test('all fallback references point to valid directives', () => {
		for (const spec of csp_directive_specs) {
			if (spec.fallback) {
				for (const fallback_name of spec.fallback) {
					assert.ok(
						csp_directive_spec_by_name.has(fallback_name),
						`${spec.name} fallback ${fallback_name} should be a valid directive`
					);
				}
			}
		}
	});

	test('fallback_of lists the directives that fall back to it', () => {
		assert.deepEqual(csp_directive_spec_by_name.get('child-src')?.fallback_of, [
			'frame-src',
			'worker-src'
		]);
		assert.isNull(csp_directive_spec_by_name.get('img-src')?.fallback_of);
	});
});

describe('fallbacks match the spec', () => {
	// CSP Level 3 editor's draft, "Get fetch directive fallback list", less each list's
	// first entry, which is the directive itself:
	// https://w3c.github.io/webappsec-csp/#directive-fallback-list
	const SPEC_FALLBACKS: Array<[CspDirective, Array<CspDirective>]> = [
		['script-src-elem', ['script-src', 'default-src']],
		['script-src-attr', ['script-src', 'default-src']],
		['style-src-elem', ['style-src', 'default-src']],
		['style-src-attr', ['style-src', 'default-src']],
		['worker-src', ['child-src', 'script-src', 'default-src']],
		['connect-src', ['default-src']],
		['manifest-src', ['default-src']],
		['object-src', ['default-src']],
		['frame-src', ['child-src', 'default-src']],
		['media-src', ['default-src']],
		['font-src', ['default-src']],
		['img-src', ['default-src']]
	];

	for (const [name, fallback] of SPEC_FALLBACKS) {
		test(`${name} falls back to ${fallback.join(', then ')}`, () => {
			assert.deepEqual(csp_directive_spec_by_name.get(name)?.fallback, fallback);
		});
	}
});

describe('no circular fallback chains', () => {
	test('no directive can reach itself through fallback chain', () => {
		// BFS through all fallback branches — convergent paths are fine, only cycles are bugs.
		for (const spec of csp_directive_specs) {
			if (!spec.fallback) continue;

			const visited: Set<CspDirective> = new Set();
			visited.add(spec.name);
			const queue: Array<CspDirective> = [...spec.fallback];

			while (queue.length > 0) {
				const fallback_name = queue.shift()!;
				if (fallback_name === spec.name) {
					assert.fail(`Circular fallback detected: ${spec.name} → ... → ${spec.name}`);
				}

				if (visited.has(fallback_name)) continue;

				visited.add(fallback_name);
				const fallback_spec = csp_directive_spec_by_name.get(fallback_name);
				if (fallback_spec?.fallback) {
					queue.push(...fallback_spec.fallback);
				}
			}
		}
	});

	test('fallback chains have a sane depth limit', () => {
		// Walks the first-fallback-only path, mirroring the longest known chain
		// (worker-src → child-src → script-src → default-src, depth 3).
		const MAX_DEPTH = 5;

		for (const spec of csp_directive_specs) {
			if (!spec.fallback) continue;

			let depth = 0;
			let current: typeof spec | undefined = spec;

			while (current?.fallback && depth < MAX_DEPTH) {
				depth++;
				current = csp_directive_spec_by_name.get(current.fallback[0]!);
			}

			assert.ok(
				depth <= MAX_DEPTH,
				`${spec.name} has fallback chain depth of ${depth}, exceeds max of ${MAX_DEPTH}`
			);
		}
	});
});
