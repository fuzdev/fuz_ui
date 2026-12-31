/**
 * @vitest-environment jsdom
 */

import { create_shared_positioning_tests } from './contextmenu_test_positioning.ts';
import ContextmenuRootForSafariCompatibility from '#lib/ContextmenuRootForSafariCompatibility.svelte';

create_shared_positioning_tests(
	ContextmenuRootForSafariCompatibility,
	'ContextmenuRootForSafariCompatibility',
	{ requires_longpress: true }
);
