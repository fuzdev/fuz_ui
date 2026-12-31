import { describe, test, assert } from 'vitest';
import { createRawSnippet } from 'svelte';
import { render } from 'svelte/server';

import HueInput from '#lib/HueInput.svelte';

const to_range = (body: string): string => /<input type="range"[^>]*>/.exec(body)![0];

describe('HueInput', () => {
	test('its slider is named by its title too', () => {
		const children = createRawSnippet(() => ({ render: () => '<b>the title</b>' }));
		const { body } = render(HueInput, { props: { children } });
		const range = to_range(body);
		assert.include(range, 'aria-label="hue"');
		const [title_id, range_id] = /aria-labelledby="([^"]*)"/.exec(range)![1]!.split(' ');
		assert.include(range, `id="${range_id}"`);
		assert.match(body, new RegExp(`id="${title_id}"[^>]*>.*the title`));
	});

	test('with no title its slider has the default name', () => {
		const range = to_range(render(HueInput).body);
		assert.include(range, 'aria-label="hue"');
		assert.notInclude(range, 'aria-labelledby');
	});
});
