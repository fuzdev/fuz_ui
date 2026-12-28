import { describe, test, assert, vi } from 'vitest';
import { render } from 'svelte/server';

import DocsMenu from '#lib/DocsMenu.svelte';

vi.mock('$app/state', () => ({ page: { url: new URL('https://fuz.test/docs') } }));
vi.mock('$app/paths', () => ({ resolve: (path: string) => path }));

/** The text of each category's header and each tome's link, in order. */
const render_menu = (tomes: Array<{ slug: string; category: string }>): Array<string> => {
	const { body } = render(DocsMenu, { props: { tomes } });
	return body
		.replace(/<[^>]*>/g, '\n')
		.split('\n')
		.map((line) => line.trim())
		.filter(Boolean);
};

describe('DocsMenu', () => {
	test('categories are in the order the tomes first name them, integer-like ones too', () => {
		assert.deepEqual(
			render_menu([
				{ slug: 'a', category: 'guide' },
				{ slug: 'b', category: '2024' },
				{ slug: 'c', category: 'guide' }
			]),
			['guide', 'a', 'c', '2024', 'b']
		);
	});

	test('a category can have the name of an object method', () => {
		assert.deepEqual(render_menu([{ slug: 'a', category: 'constructor' }]), ['constructor', 'a']);
	});

	test('its lists keep their items', () => {
		const { body } = render(DocsMenu, { props: { tomes: [{ slug: 'a', category: 'guide' }] } });
		assert.match(body, /<ul[^>]*>(<!--[^>]*-->)*<li>/);
	});
});
