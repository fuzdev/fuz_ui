/**
 * @vitest-environment jsdom
 */

import { create_shared_keyboard_tests } from './contextmenu_test_keyboard.ts';
import ContextmenuRootForSafariCompatibility from '#lib/ContextmenuRootForSafariCompatibility.svelte';

create_shared_keyboard_tests(
	ContextmenuRootForSafariCompatibility,
	'ContextmenuRootForSafariCompatibility',
	{ requires_longpress: true }
);
