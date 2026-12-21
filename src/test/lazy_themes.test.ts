import { describe, test, assert } from 'vitest';
import { exemplar_themes } from '@fuzdev/fuz_css/exemplar_themes.ts';
import { default_themes } from '@fuzdev/fuz_css/themes.ts';

import { lazy_themes, load_lazy_theme } from '#routes/lazy_themes.svelte.ts';

const shipped_themes = [...default_themes, ...exemplar_themes];

describe('lazy_themes', () => {
	test('lists every theme fuz_css ships, in its order', () => {
		assert.deepEqual(
			lazy_themes.map((t) => t.name),
			shipped_themes.map((t) => t.name)
		);
	});

	test.each(shipped_themes)('loads $name', async (theme) => {
		const lazy_theme = lazy_themes.find((t) => t.name === theme.name);
		assert.isDefined(lazy_theme);
		assert.strictEqual(await load_lazy_theme(lazy_theme), theme);
	});
});
