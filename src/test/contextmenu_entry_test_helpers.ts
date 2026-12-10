import { assert } from 'vitest';
import { flushSync } from 'svelte';

import ContextmenuEntryHarness from './ContextmenuEntryHarness.svelte';
import { mount_component, create_mouse_event } from './test_helpers.ts';

export interface MountedEntry {
	instance: any;
	container: HTMLElement;
	entry: HTMLElement;
}

/** Mounts one contextmenu entry inside a `ContextmenuState` context. */
export const mount_entry = (props: Record<string, any>): MountedEntry => {
	const { instance, container } = mount_component(ContextmenuEntryHarness as any, props);
	flushSync();
	const entry = container.querySelector<HTMLElement>('.menuitem');
	assert(entry);
	return { instance, container, entry };
};

/** Clicks and waits out the entry's deferred activation and the work it starts. */
export const click_entry = async (entry: HTMLElement): Promise<void> => {
	entry.dispatchEvent(create_mouse_event('click'));
	await new Promise((resolve) => setTimeout(resolve));
	for (let i = 0; i < 5; i++) await Promise.resolve();
	flushSync();
};
