/**
 * @vitest-environment jsdom
 */

import { create_shared_keyboard_tests } from './contextmenu_test_keyboard.ts';
import ContextmenuRoot from '#lib/ContextmenuRoot.svelte';

create_shared_keyboard_tests(ContextmenuRoot, 'ContextmenuRoot');
