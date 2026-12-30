import { describe, test, assert } from 'vitest';
import { render } from 'svelte/server';

import Svg from '#lib/Svg.svelte';
import type { SvgData } from '#lib/svg.ts';

const render_body = (data: SvgData, props: Record<string, unknown> = {}): string =>
	render(Svg, { props: { data, ...props } }).body;

/** The opening tags of every element named `name`. */
const tags_of = (body: string, name: string): Array<string> =>
	body.match(new RegExp(`<${name}\\b[^>]*>`, 'g')) ?? [];

/** The value of `attr` in an opening tag, `undefined` when it has none. */
const attr_of = (tag: string, attr: string): string | undefined =>
	new RegExp(` ${attr}="([^"]*)"`).exec(tag)?.[1];

describe('Svg annotations', () => {
	test('draws none when the data has none', () => {
		assert.deepEqual(tags_of(render_body({ paths: [{ d: 'M0 0' }] }), 'text'), []);
	});

	test('draws each as a `text` element after the paths', () => {
		const body = render_body({
			paths: [{ d: 'M0 0' }],
			annotations: [
				{ x: 1, y: 2, lines: ['a'] },
				{ x: 3, y: 4, lines: ['b'] }
			]
		});
		const texts = tags_of(body, 'text');
		assert.lengthOf(texts, 2);
		assert.deepEqual(
			texts.map((tag) => [attr_of(tag, 'x'), attr_of(tag, 'y')]),
			[
				['1', '2'],
				['3', '4']
			]
		);
		assert.isBelow(body.indexOf('<path'), body.indexOf('<text'));
	});

	test("draws a line as a `tspan` at the annotation's `x`, each after the first a line down", () => {
		const body = render_body({ annotations: [{ x: 5, y: 6, lines: ['a', 'b', 'c'] }] });
		const tspans = tags_of(body, 'tspan');
		assert.deepEqual(
			tspans.map((tag) => attr_of(tag, 'x')),
			['5', '5', '5']
		);
		assert.deepEqual(
			tspans.map((tag) => attr_of(tag, 'dy')),
			[undefined, '1.2em', '1.2em']
		);
	});

	test('takes the distance between lines from `line_height`, and keeps it off the element', () => {
		const body = render_body({
			annotations: [{ x: 0, y: 0, lines: ['a', 'b'], line_height: 2 }]
		});
		assert.strictEqual(attr_of(tags_of(body, 'tspan')[1]!, 'dy'), '2em');
		assert.notInclude(body, 'line_height');
		assert.notInclude(body, 'lines=');
	});

	// a space between two lines would be drawn after the first, moving a centered or
	// end-anchored line off its `x`
	test('leaves no whitespace around a line', () => {
		const body = render_body({ annotations: [{ x: 0, y: 0, lines: ['a', 'b'] }] });
		const text = /<text\b[^>]*>(.*?)<\/text>/s.exec(body)![1]!;
		assert.notMatch(text.replace(/<!--.*?-->/gs, ''), /\s(?![^<]*>)/);
	});

	test('fills an annotation as it fills a path', () => {
		const annotations = [{ x: 0, y: 0, lines: ['a'] }];
		const fill_of = (data: SvgData, props?: Record<string, unknown>): string | undefined =>
			attr_of(tags_of(render_body(data, props), 'text')[0]!, 'fill');
		assert.strictEqual(fill_of({ annotations }), 'currentColor');
		assert.strictEqual(fill_of({ annotations, fill: 'red' }), 'red');
		assert.strictEqual(fill_of({ annotations, fill: 'red' }, { fill: 'blue' }), 'blue');
		assert.strictEqual(
			fill_of({ annotations: [{ x: 0, y: 0, lines: ['a'], fill: 'green' }], fill: 'red' }),
			'green'
		);
	});

	test('passes its other attributes to the `text` element', () => {
		const body = render_body({
			annotations: [{ x: 0, y: 0, lines: ['a'], 'text-anchor': 'middle', 'font-size': 12 }]
		});
		const tag = tags_of(body, 'text')[0]!;
		assert.strictEqual(attr_of(tag, 'text-anchor'), 'middle');
		assert.strictEqual(attr_of(tag, 'font-size'), '12');
	});

	test('renders markup in a line as text', () => {
		const body = render_body({ annotations: [{ x: 0, y: 0, lines: ['<b>a</b>'] }] });
		assert.notInclude(body, '<b>');
		assert.include(body, '&lt;b>a&lt;/b>');
	});
});
