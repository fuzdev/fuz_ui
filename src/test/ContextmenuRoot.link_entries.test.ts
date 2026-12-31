/**
 * @vitest-environment jsdom
 */

import { create_shared_link_entry_tests } from './contextmenu_test_link_entries.ts';
import ContextmenuRoot from '#lib/ContextmenuRoot.svelte';

create_shared_link_entry_tests(ContextmenuRoot, 'ContextmenuRoot');
