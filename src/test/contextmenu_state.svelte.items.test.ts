import { describe, test, assert, beforeEach } from 'vitest';

import { ContextmenuEntryState, ContextmenuRootMenuState } from '#lib/contextmenu_state.svelte.ts';

/**
 * Direct tests for `ContextmenuItemList` (via the concrete `ContextmenuRootMenuState`),
 * focusing on the invariant between the non-reactive source array and the
 * published immutable snapshots - the mutators and the setter must stay
 * consistent no matter how they interleave.
 */
describe('ContextmenuItemList', () => {
	let menu: ContextmenuRootMenuState;

	const create_entry = () => new ContextmenuEntryState(menu, () => () => {});

	beforeEach(() => {
		menu = new ContextmenuRootMenuState();
	});

	test('add_item appends and publishes a new snapshot', () => {
		const before = menu.items;
		const entry = create_entry();

		menu.add_item(entry);

		assert.notStrictEqual(menu.items, before);
		assert.deepEqual([...menu.items], [entry]);
	});

	test('remove_item removes and publishes a new snapshot', () => {
		const entry_a = create_entry();
		const entry_b = create_entry();
		menu.add_item(entry_a);
		menu.add_item(entry_b);
		const before = menu.items;

		menu.remove_item(entry_a);

		assert.notStrictEqual(menu.items, before);
		assert.deepEqual([...menu.items], [entry_b]);
	});

	test('remove_item of an absent item preserves the snapshot reference', () => {
		menu.add_item(create_entry());
		const before = menu.items;

		menu.remove_item(create_entry());

		assert.strictEqual(menu.items, before);
	});
});
