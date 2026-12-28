// @vitest-environment jsdom

/**
 * Tests for how `StyleVariableButton` treats a name that isn't a fuz_css
 * variable.
 *
 * @module
 */

import { describe, test, assert, afterEach } from 'vitest';
import { createRawSnippet } from 'svelte';

import StyleVariableButton from '#lib/StyleVariableButton.svelte';
import { mount_component, unmount_component } from './test_helpers.ts';

describe('StyleVariableButton', () => {
	let mounted: ReturnType<typeof mount_component> | undefined;

	afterEach(async () => {
		if (mounted) await unmount_component(mounted.instance, mounted.container);
		mounted = undefined;
		document.body.replaceChildren();
	});

	test('renders the name of a variable', () => {
		mounted = mount_component(StyleVariableButton, { name: 'space_md' });
		assert.strictEqual(mounted.container.textContent, 'space_md');
	});

	test('throws at render for an unknown name, with or without children', () => {
		const children = createRawSnippet(() => ({ render: () => '<span>a</span>' }));
		for (const props of [{ name: 'nope' }, { name: 'nope', children }]) {
			assert.throws(
				() => mount_component(StyleVariableButton, props),
				/cannot find variable named "nope"/
			);
		}
	});
});
