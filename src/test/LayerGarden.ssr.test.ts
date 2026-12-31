import { describe, test, assert } from 'vitest';
import type { ComponentProps } from 'svelte';
import { render } from 'svelte/server';

import LayerGarden from '#lib/LayerGarden.svelte';
import { create_layer_garden } from '#lib/layer_garden.ts';
import { to_stack_color_class } from '#lib/stack_logos.ts';

const garden = create_layer_garden({
	layers: ['apps', 'frontend', 'utilities'],
	projects: [
		{ name: 'cord', layer: 'apps' },
		{ name: 'fuz_ui', layer: 'frontend' },
		{ name: 'unlisted', layer: 'frontend' },
		{ name: 'fuz_schema', layer: 'utilities' }
	],
	foundations: [{ name: 'languages', items: ['TypeScript', 'Rust'] }]
});

const to_body = (props: Partial<ComponentProps<typeof LayerGarden>> = {}): string =>
	render(LayerGarden, { props: { garden, ...props } }).body;

/** The classes and text of each project's name, in order. */
const to_names = (body: string): Array<[name: string, classes: Array<string>]> =>
	Array.from(body.matchAll(/<text class="(label[^"]*)"[^>]*>([^<]*)</g), (m) => [
		m[2]!.trim(),
		m[1]!.split(' ').filter((c) => c !== 'label' && !c.startsWith('svelte-'))
	]);

describe('LayerGarden', () => {
	test('each name has its color on the stack page, and one with none keeps the link color', () => {
		const names = to_names(to_body());
		assert.deepEqual(
			names,
			garden.nodes.map(({ name }) => {
				const color_class = to_stack_color_class(name);
				return [name, color_class ? [color_class] : []];
			})
		);
		assert.lengthOf(names.find(([name]) => name === 'fuz_ui')![1], 1);
		assert.lengthOf(names.find(([name]) => name === 'unlisted')![1], 0);
	});

	test('a project links where `to_href` says, and nowhere without one', () => {
		const to_links = (body: string): Array<string> =>
			Array.from(body.matchAll(/<a [^>]*href="([^"]*)"/g), (m) => m[1]!);
		assert.deepEqual(to_links(to_body()), []);
		const body = to_body({ to_href: ({ name }) => (name === 'unlisted' ? null : `/p/${name}`) });
		assert.deepEqual(to_links(body), ['/p/cord', '/p/fuz_ui', '/p/fuz_schema']);
		assert.lengthOf(to_names(body), garden.nodes.length);
	});

	test('compact, it is one image named by its active project, with no words or links', () => {
		const body = to_body({ compact: true, active: 'fuz_ui', to_href: () => '/p' });
		assert.match(body, /<svg [^>]*role="img"[^>]*aria-label="fuz_ui in the frontend layer/);
		assert.notInclude(body, '<a ');
		assert.lengthOf(to_names(body), 0);
		assert.notInclude(body, 'TypeScript');
		assert.match(to_body({ compact: true }), /role="img"[^>]*aria-label="the layers of the stack/);
	});

	test('its sky keeps its own gradient', () => {
		const body = to_body();
		const id = /<linearGradient id="([^"]*-sky)"/.exec(body)![1]!;
		assert.include(body, `fill="url(#${id})"`);
	});
});
