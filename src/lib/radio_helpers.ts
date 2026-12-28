import { swallow } from '@fuzdev/fuz_util/dom.ts';

/**
 * The `keydown` handler of each `<button role="radio">` in a `role="radiogroup"`, which gives them
 * the arrow keys of native radio buttons.
 *
 * An arrow key focuses and clicks the next radio that isn't disabled, or the previous one, and
 * wraps at the ends. The event goes no further, so the page doesn't scroll. Left and right follow
 * the group's text direction. With Ctrl, Alt, or Meta held an arrow is left to the browser.
 */
export const radio_handle_keydown = (
	event: KeyboardEvent & { currentTarget: HTMLElement }
): void => {
	const { key, currentTarget: radio } = event;
	if (event.ctrlKey || event.altKey || event.metaKey) return;
	if (!/^Arrow(Up|Down|Left|Right)$/u.test(key)) return;
	const group = radio.closest('[role="radiogroup"]');
	if (!group) return;
	swallow(event);

	const rtl = getComputedStyle(group).direction === 'rtl';
	const forward = key === 'ArrowDown' || key === (rtl ? 'ArrowLeft' : 'ArrowRight');
	const radios = Array.from(group.querySelectorAll<HTMLElement>('[role="radio"]:not(:disabled)'));
	const next = radios.at((radios.indexOf(radio) + (forward ? 1 : -1)) % radios.length);
	// with no other to go to, a click would only repeat the pick
	if (!next || next === radio) return;
	next.focus();
	next.click();
};
