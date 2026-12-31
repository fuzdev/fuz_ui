import type { Module } from './module.svelte.ts';
import type { ContextmenuParams } from './contextmenu_state.svelte.ts';

// TODO @many expand contextmenus for docs

export const create_module_contextmenu = (module: Module): Array<ContextmenuParams> => {
	return [
		// View source on GitHub
		{ snippet: 'link', props: { href: module.url_github } }
	];
};
