/**
 * @vitest-environment jsdom
 */

import { create_shared_scoped_tests } from './contextmenu_test_scoped.ts';
import ContextmenuRoot from '#lib/ContextmenuRoot.svelte';

create_shared_scoped_tests(ContextmenuRoot, 'ContextmenuRoot');
