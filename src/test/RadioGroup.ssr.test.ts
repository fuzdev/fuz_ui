/**
 * Server-render tests for `RadioGroup` and the inputs like it: the roles, names, checked states,
 * and tab stops a page ships before its script runs.
 *
 * @module
 */

import type { ComponentProps } from 'svelte';
import { describe, test, assert } from 'vitest';
import { render } from 'svelte/server';
import { default_themes } from '@fuzdev/fuz_css/themes.ts';

import RadioGroup from '#lib/RadioGroup.svelte';
import RadioInputsHarness from './RadioInputsHarness.svelte';

/** The opening tags with a role or a title, without the attributes for styling. */
const to_tags = (body: string): Array<string> =>
	Array.from(body.matchAll(/<\w+ [^>]*\b(?:role|title)="[^>]*>/gu), ([tag]) =>
		tag.replace(/ (?:type|class|style)="[^"]*"/gu, '')
	);

const render_group = (props: Record<string, unknown> = {}): Array<string> =>
	to_tags(
		render(RadioGroup<string>, {
			props: {
				options: ['a', 'b', 'c'],
				value: 'b',
				label: 'letters',
				option_label: (option) => option,
				...props
			}
		}).body
	);

const radio = (checked: boolean, tabindex: 0 | -1): string =>
	`<button role="radio" aria-checked="${checked}" tabindex="${tabindex}">`;

describe('RadioGroup', () => {
	test('is a named group with one tab stop, on the checked radio', () => {
		assert.deepEqual(render_group(), [
			'<div role="radiogroup" aria-label="letters">',
			radio(false, -1),
			radio(true, 0),
			radio(false, -1)
		]);
	});

	test('takes the id of a visible title for its name', () => {
		assert.strictEqual(
			render_group({ label: undefined, 'aria-labelledby': 'x' })[0],
			'<div aria-labelledby="x" role="radiogroup">'
		);
	});

	test('has a type that requires a name', () => {
		type Props = ComponentProps<typeof RadioGroup<string>>;
		const base = { options: ['a'], value: 'a', option_label: String };
		const named: Array<Props> = [
			{ ...base, label: 'x' },
			{ ...base, 'aria-labelledby': 'x' }
		];
		// @ts-expect-error -- neither a `label` nor an `aria-labelledby`
		const unnamed: Props = base;
		assert.lengthOf([...named, unnamed], 3);
	});

	test('has a type that takes an owner with nothing picked', () => {
		type Size = 's' | 'm';
		const labels: Record<Size, string> = { s: 'small', m: 'medium' };
		const picked = undefined as Size | undefined;
		const props = <T>(p: ComponentProps<typeof RadioGroup<T>>): typeof p => p;
		assert.ok(
			props({
				options: ['s', 'm'] as Array<Size>,
				value: picked,
				label: 'size',
				// `option` would be `Size | undefined` if `value` widened it
				option_label: (option) => labels[option]
			})
		);
	});

	test('has a type that checks the value against the options', () => {
		const props = <T>(p: ComponentProps<typeof RadioGroup<T>>): typeof p => p;
		const options: Array<'s' | 'm'> = ['s', 'm'];
		assert.ok(
			props({
				options,
				// @ts-expect-error -- not an option, and it would widen `T` if `value` inferred it
				value: 'l',
				label: 'size',
				option_label: String
			})
		);
	});

	test('has its tab stop on the first radio with none checked', () => {
		assert.deepEqual(render_group({ value: undefined }).slice(1), [
			radio(false, 0),
			radio(false, -1),
			radio(false, -1)
		]);
	});

	test('disables every option', () => {
		const tags = render_group({ disabled: true }).slice(1);
		assert.lengthOf(tags, 3);
		for (const tag of tags) assert.match(tag, / disabled\b/);
	});
});

describe('the inputs with fixed options', () => {
	const render_inputs = (props: Record<string, unknown> = {}): Array<string> =>
		to_tags(render(RadioInputsHarness, { props }).body);

	test('are named groups', () => {
		const others = default_themes.slice(1);
		assert.deepEqual(render_inputs(), [
			'<div role="radiogroup" aria-label="color scheme">',
			radio(false, -1),
			radio(true, 0),
			radio(false, -1),
			'<div role="radiogroup" aria-label="contrast">',
			radio(true, 0),
			radio(false, -1),
			'<div role="radiogroup" aria-label="theme">',
			radio(true, 0),
			...others.map(() => radio(false, -1))
		]);
	});

	test('take another name', () => {
		assert.deepEqual(
			render_inputs({ label: 'x', 'aria-labelledby': 'y' }).filter((tag) =>
				tag.includes('radiogroup')
			),
			[
				'<div aria-labelledby="y" role="radiogroup" aria-label="x">',
				'<div aria-labelledby="y" role="radiogroup" aria-label="x">',
				'<div aria-labelledby="y" role="radiogroup" aria-label="x">'
			]
		);
	});
});
