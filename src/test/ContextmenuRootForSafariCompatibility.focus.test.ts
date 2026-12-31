/**
 * @vitest-environment jsdom
 */

import { create_shared_focus_tests } from './contextmenu_test_focus.ts';
import ContextmenuRootForSafariCompatibility from '#lib/ContextmenuRootForSafariCompatibility.svelte';

create_shared_focus_tests(
	ContextmenuRootForSafariCompatibility,
	'ContextmenuRootForSafariCompatibility'
);
