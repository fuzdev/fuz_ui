import { test, assert, describe } from 'vitest';
import { createHash } from 'node:crypto';
import { render } from 'svelte/server';

import ImgOrSvg from '#lib/ImgOrSvg.svelte';
import { create_csp_directives, SVELTE_LOAD_HANDLER_HASH } from '#lib/csp.ts';

// The hash is of a string inside Svelte, so a Svelte upgrade that changes it brings the CSP
// violation back with nothing but a console message. This reads it from a real render.

describe('SVELTE_LOAD_HANDLER_HASH', () => {
	test("is the sha256 of each handler in Svelte's server render", () => {
		const { body } = render(ImgOrSvg, { props: { src: '/a.png', label: 'a' } });
		const handlers = Array.from(body.matchAll(/ on\w+="([^"]*)"/g), (m) => m[1]!);
		assert.lengthOf(handlers, 2);
		for (const handler of handlers) {
			assert.strictEqual(
				'sha256-' + createHash('sha256').update(handler).digest('base64'),
				SVELTE_LOAD_HANDLER_HASH
			);
		}
	});

	test('`unsafe-inline` added beside it throws, since browsers would ignore it', () => {
		assert.throws(
			() => create_csp_directives({ extend: [{ 'script-src-attr': ['unsafe-inline'] }] }),
			/Directive 'script-src-attr' has 'unsafe-inline' alongside a hash.*every inline event handler/
		);
		assert.throws(() =>
			create_csp_directives({
				extend: [{ 'script-src-attr': ['unsafe-inline', 'strict-dynamic'] as any }]
			})
		);
	});

	test('another handler can be added by its hash, or all of them allowed by an override', () => {
		assert.deepEqual(
			create_csp_directives({ extend: [{ 'script-src-attr': ['sha256-a'] }] })['script-src-attr'],
			['unsafe-hashes', SVELTE_LOAD_HANDLER_HASH, 'sha256-a']
		);
		assert.deepEqual(
			create_csp_directives({ overrides: { 'script-src-attr': ['unsafe-inline'] } })[
				'script-src-attr'
			],
			['unsafe-inline']
		);
	});
});
