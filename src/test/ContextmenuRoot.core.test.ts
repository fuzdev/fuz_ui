/**
 * @vitest-environment jsdom
 */

import { create_shared_core_tests } from './contextmenu_test_core.ts';
import ContextmenuRoot from '#lib/ContextmenuRoot.svelte';

create_shared_core_tests(ContextmenuRoot, 'ContextmenuRoot');
