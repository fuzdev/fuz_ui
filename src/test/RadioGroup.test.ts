/**
 * @vitest-environment jsdom
 */
import { describe, test, assert, vi, afterEach } from 'vitest';
import { flushSync } from 'svelte';

import RadioGroupHarness from './RadioGroupHarness.svelte';
import { create_keyboard_event, mount_component, unmount_component } from './test_helpers.ts';

let mounted: { instance: any; container: HTMLElement } | null = null;

afterEach(async () => {
	if (mounted) {
		await unmount_component(mounted.instance, mounted.container);
		mounted = null;
	}
});

const mount = (props: Record<string, any> = {}): void => {
	mounted = mount_component(RadioGroupHarness as any, props);
	flushSync();
};

const query_radios = (): Array<HTMLButtonElement> =>
	Array.from(mounted!.container.querySelectorAll<HTMLButtonElement>('[role="radio"]'));

const get_radio = (text: string): HTMLButtonElement => {
	const radio = query_radios().find((r) => r.textContent.trim() === text);
	assert.ok(radio);
	return radio;
};

const focus = (text: string): void => {
	get_radio(text).focus();
	flushSync();
};

/** Presses a key on the focused element, and returns its event. */
const press = (key: string, options?: KeyboardEventInit): KeyboardEvent => {
	const event = create_keyboard_event(key, options);
	document.activeElement!.dispatchEvent(event);
	flushSync();
	return event;
};

const to_texts = (elements: Array<Element>): Array<string> =>
	elements.map((e) => e.textContent.trim());

/** The checked radios, which have the class `selected` too, the tab stops, and the focus. */
const read = (): { checked: string; tab_stops: string; focused: string } => {
	const to_text = (matches: (radio: HTMLButtonElement) => boolean): string =>
		to_texts(query_radios().filter(matches)).join();
	const checked = to_text((r) => r.ariaChecked === 'true');
	assert.strictEqual(
		to_text((r) => r.classList.contains('selected')),
		checked
	);
	return {
		checked,
		tab_stops: to_text((r) => r.tabIndex === 0),
		focused: to_text((r) => r === document.activeElement)
	};
};

const at = (text: string) => ({ checked: text, tab_stops: text, focused: text });

describe('RadioGroup', () => {
	describe('arrow keys', () => {
		test.each([
			['ArrowRight', 'a', 'b'],
			['ArrowDown', 'a', 'b'],
			['ArrowLeft', 'b', 'a'],
			['ArrowUp', 'b', 'a'],
			['ArrowRight', 'c', 'a'],
			['ArrowDown', 'c', 'a'],
			['ArrowLeft', 'a', 'c'],
			['ArrowUp', 'a', 'c']
		])('%s goes from %s to %s, and selects it', (key, from, to) => {
			const onselect = vi.fn();
			mount({ initial: from, onselect });
			focus(from);
			press(key);
			assert.deepEqual(read(), at(to));
			assert.deepEqual(onselect.mock.calls, [[to]]);
		});

		test.each([
			['ArrowRight', 'a'],
			['ArrowLeft', 'c'],
			['ArrowDown', 'c'],
			['ArrowUp', 'a']
		])('%s from b goes to %s right to left', (key, to) => {
			mount({ initial: 'b', style: 'direction: rtl' });
			focus('b');
			press(key);
			assert.deepEqual(read(), at(to));
		});

		test('skip a disabled button', () => {
			mount();
			get_radio('b').disabled = true;
			focus('a');
			press('ArrowRight');
			assert.deepEqual(read(), at('c'));
		});

		test('neither scroll the page nor reach a handler around the group', () => {
			const onkeydown = vi.fn();
			mount({ onkeydown });
			focus('a');
			assert.ok(press('ArrowDown').defaultPrevented);
			assert.lengthOf(onkeydown.mock.calls, 0);
		});

		test('select nothing again with one option', () => {
			const onselect = vi.fn();
			mount({ options: ['a'], onselect });
			focus('a');
			assert.ok(press('ArrowDown').defaultPrevented);
			assert.lengthOf(onselect.mock.calls, 0);
		});

		test.each(['ctrlKey', 'altKey', 'metaKey'])('are left alone with %s', (modifier) => {
			const onkeydown = vi.fn();
			mount({ onkeydown });
			focus('a');
			assert.notOk(press('ArrowRight', { [modifier]: true }).defaultPrevented);
			assert.deepEqual(read(), at('a'));
			assert.lengthOf(onkeydown.mock.calls, 1);
		});

		test('move with Shift, as in a native group', () => {
			mount();
			focus('a');
			press('ArrowRight', { shiftKey: true });
			assert.deepEqual(read(), at('b'));
		});
	});

	test.each(['Tab', 'Enter', 'Escape', 'Home', 'End', 'PageDown', ' ', 'b'])(
		'the key "%s" is left alone',
		(key) => {
			const onkeydown = vi.fn();
			mount({ onkeydown });
			focus('a');
			assert.notOk(press(key).defaultPrevented);
			assert.lengthOf(onkeydown.mock.calls, 1);
		}
	);

	describe('a refused pick', () => {
		const picks: Array<[label: string, pick: (from: string, to: string, key: string) => void]> = [
			[
				'a click',
				(_from, to) => {
					focus(to);
					get_radio(to).click();
					flushSync();
				}
			],
			['a key', (_from, _to, key) => void press(key)]
		];

		test.each(picks)(
			'by %s keeps the focus, the tab stop on the checked option',
			(_label, pick) => {
				const onselect = vi.fn();
				mount({ onselect, accepts: () => false });
				focus('a');
				pick('a', 'b', 'ArrowRight');
				assert.deepEqual(read(), { checked: 'a', tab_stops: 'a', focused: 'b' });
				assert.deepEqual(onselect.mock.calls, [['b']]);
			}
		);

		test('leaves the next arrow to go on from it', () => {
			mount({ accepts: (option: string) => option !== 'b' });
			focus('a');
			press('ArrowRight');
			press('ArrowRight');
			assert.deepEqual(read(), at('c'));
		});
	});

	test('a click on the selected option is no pick', () => {
		const onselect = vi.fn();
		mount({ onselect });
		get_radio('a').click();
		flushSync();
		assert.lengthOf(onselect.mock.calls, 0);
		get_radio('b').click();
		flushSync();
		get_radio('b').click();
		flushSync();
		assert.deepEqual(onselect.mock.calls, [['b']]);
	});

	test('a refused option can be picked again', () => {
		const onselect = vi.fn();
		mount({ onselect, accepts: () => false });
		get_radio('b').click();
		flushSync();
		get_radio('b').click();
		flushSync();
		assert.deepEqual(onselect.mock.calls, [['b'], ['b']]);
	});

	test('a pick written to an object that tells no one selects no option later', () => {
		mount({ plain: { picked: 'a' } });
		get_radio('b').click();
		flushSync();
		assert.deepEqual(read(), { checked: 'a', tab_stops: 'a', focused: '' });
		mounted!.instance.set_options(['a', 'c']);
		flushSync();
		mounted!.instance.set_options(['a', 'b', 'c']);
		flushSync();
		assert.deepEqual(read(), { checked: 'a', tab_stops: 'a', focused: '' });
	});

	test('the tab stop goes to the first option with none selected', () => {
		mount({ initial: '' });
		assert.deepEqual(read(), { checked: '', tab_stops: 'a', focused: '' });
	});

	test('`children` renders an option, named by its text', () => {
		mount({ custom: true });
		const to_names = (): Array<string> =>
			query_radios().map((r) => `${r.ariaLabel} ${r.textContent.trim()}`);
		assert.deepEqual(to_names(), ['a A!', 'b B', 'c C']);
		query_radios()[1]!.click();
		flushSync();
		assert.deepEqual(to_names(), ['a A', 'b B!', 'c C']);
	});

	test('a `key` keeps the button and its focus when its option is replaced', () => {
		mount({ options: ['a1', 'b1'], initial: 'a1', key: (option: string) => option[0] });
		focus('b1');
		const button = document.activeElement;
		mounted!.instance.set_options(['a2', 'b2']);
		flushSync();
		assert.strictEqual(get_radio('b2'), button);
		assert.strictEqual(document.activeElement, button);
	});
});
