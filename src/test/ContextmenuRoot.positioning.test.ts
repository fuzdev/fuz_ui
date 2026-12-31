/**
 * @vitest-environment jsdom
 */

import { create_shared_positioning_tests } from './contextmenu_test_positioning.ts';
import ContextmenuRoot from '#lib/ContextmenuRoot.svelte';

create_shared_positioning_tests(ContextmenuRoot, 'ContextmenuRoot');
