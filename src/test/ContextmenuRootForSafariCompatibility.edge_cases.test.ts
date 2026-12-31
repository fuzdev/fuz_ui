/**
 * @vitest-environment jsdom
 */

import { create_shared_edge_case_tests } from './contextmenu_test_edge_cases.ts';
import ContextmenuRootForSafariCompatibility from '#lib/ContextmenuRootForSafariCompatibility.svelte';

create_shared_edge_case_tests(
	ContextmenuRootForSafariCompatibility,
	'ContextmenuRootForSafariCompatibility',
	{ requires_longpress: true }
);
