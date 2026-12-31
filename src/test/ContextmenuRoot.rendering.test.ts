/**
 * @vitest-environment jsdom
 */

import { create_shared_rendering_tests } from './contextmenu_test_rendering.ts';
import ContextmenuRoot from '#lib/ContextmenuRoot.svelte';

create_shared_rendering_tests(ContextmenuRoot, 'ContextmenuRoot');
