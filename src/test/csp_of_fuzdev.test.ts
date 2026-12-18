import { describe, test, assert } from 'vitest';

import { create_csp_directives, csp_directive_value_defaults } from '#lib/csp.ts';
import { csp_directives_of_fuzdev } from '#lib/csp_of_fuzdev.ts';

describe('csp_directives_of_fuzdev', () => {
	test('extends the library defaults', () => {
		const base = create_csp_directives();
		const csp = create_csp_directives({ extend: [csp_directives_of_fuzdev] });

		for (const [name, sources] of Object.entries(csp_directives_of_fuzdev)) {
			const directive = name as keyof typeof csp_directives_of_fuzdev;
			assert.deepEqual(csp[directive], [
				...(base[directive] as Array<string>),
				...(sources as Array<string>)
			]);
		}
	});

	test('changes only the directives it names', () => {
		const base = create_csp_directives();
		const csp = create_csp_directives({ extend: [csp_directives_of_fuzdev] });

		assert.deepEqual(Object.keys(csp), Object.keys(base));
		for (const name of Object.keys(base) as Array<keyof typeof base>) {
			if (name in csp_directives_of_fuzdev) continue;
			assert.deepEqual(csp[name], base[name], `${name} should be unchanged`);
		}
	});

	test("names no directive that defaults to ['none']", () => {
		// `extend` throws on one, so naming it would break every caller on the defaults
		for (const name of Object.keys(csp_directives_of_fuzdev)) {
			assert.notDeepEqual(
				csp_directive_value_defaults[name as keyof typeof csp_directive_value_defaults],
				['none'],
				`${name} defaults to ['none']`
			);
		}
	});

	test('grants no script, style, or worker sources', () => {
		for (const name of Object.keys(csp_directives_of_fuzdev)) {
			assert.notMatch(name, /^(script|style|worker)-src/);
		}
	});
});
