/**
 * @vitest-environment jsdom
 */

import { create_shared_nested_tests } from './contextmenu_test_nested.ts';
import ContextmenuRoot from '#lib/ContextmenuRoot.svelte';

create_shared_nested_tests(ContextmenuRoot, 'ContextmenuRoot');
