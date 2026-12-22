import type { StyleVariable } from '@fuzdev/fuz_css/variable.ts';

import { create_context } from './context_helpers.ts';

/**
 * The variable last selected with a `StyleVariableButton`. Set it on a component around the
 * buttons and what reads it. When it isn't set, each gets a selection of its own.
 */
export const selected_variable_context = create_context(() => new SelectedStyleVariable(null));

// TODO maybe change this to a generic wrapper class for any value?
export class SelectedStyleVariable {
	value: StyleVariable | null = $state.raw()!;

	constructor(initial: StyleVariable | null = null) {
		this.value = initial;
	}
}
