/**
 * @vitest-environment jsdom
 */

import { create_shared_focus_tests } from './contextmenu_test_focus.ts';
import ContextmenuRoot from '#lib/ContextmenuRoot.svelte';

create_shared_focus_tests(ContextmenuRoot, 'ContextmenuRoot');
