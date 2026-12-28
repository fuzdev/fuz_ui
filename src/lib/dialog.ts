import { create_context } from './context_helpers.ts';

export type DialogAlign = 'center' | 'top';
export const dialog_aligns: Array<DialogAlign> = ['center', 'top'];

/**
 * What `Dialog` gives its content, through `dialog_context` and as the argument of its
 * `children` snippet.
 */
export interface DialogContext {
	/**
	 * Closes the dialog, unless `Dialog`'s `onbeforeclose` returns `false`. An event passed
	 * to it is swallowed either way (default prevented and propagation stopped), so it works
	 * as an `onclick`.
	 */
	close: (e?: Event) => void;
	/**
	 * Registers a content surface, whatever its classes, so a press inside it doesn't dismiss
	 * the dialog. Use it as an attachment on the surface:
	 * `{@attach dialog.register_surface}`.
	 *
	 * @returns a function that unregisters it
	 */
	register_surface: (element: Element) => () => void;
	/**
	 * The `id` for the visible heading, which makes it the dialog's accessible name:
	 * `<h2 id={dialog.title_id}>`. It goes unused when `Dialog` gets an `aria-label` or an
	 * `aria-labelledby`.
	 */
	readonly title_id: string;
}

export const dialog_context = create_context<DialogContext>();

/**
 * The `attrs` a custom `DialogContent` `close_button` snippet receives.
 * Spread onto a `<button>` to inherit the corner-anchored close button.
 */
export interface DialogCloseButtonAttrs {
	type: 'button';
	class: string;
	style: string;
	onclick: DialogContext['close'];
	'aria-label': string;
}
