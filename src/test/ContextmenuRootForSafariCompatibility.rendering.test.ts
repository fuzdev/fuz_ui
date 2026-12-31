/**
 * @vitest-environment jsdom
 */

import { create_shared_rendering_tests } from './contextmenu_test_rendering.ts';
import ContextmenuRootForSafariCompatibility from '#lib/ContextmenuRootForSafariCompatibility.svelte';

create_shared_rendering_tests(
	ContextmenuRootForSafariCompatibility,
	'ContextmenuRootForSafariCompatibility',
	{ requires_longpress: true }
);
