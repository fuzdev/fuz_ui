/**
 * @vitest-environment jsdom
 */

import { create_shared_nested_tests } from './contextmenu_test_nested.ts';
import ContextmenuRootForSafariCompatibility from '#lib/ContextmenuRootForSafariCompatibility.svelte';

create_shared_nested_tests(
	ContextmenuRootForSafariCompatibility,
	'ContextmenuRootForSafariCompatibility',
	{ requires_longpress: true }
);
