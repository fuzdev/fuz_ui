// @vitest-environment jsdom

import { describe, test, assert, vi, beforeEach, afterEach } from 'vitest';

import { announce } from '#lib/announce.ts';
import { read_announced } from './announce_test_helpers.ts';

beforeEach(() => {
	vi.useFakeTimers();
	document.body.innerHTML = '<main><p><button type="button">a</button></p></main>';
});

afterEach(() => {
	vi.runAllTimers();
	vi.useRealTimers();
	document.body.innerHTML = '';
});

const get_button = (): Element => document.querySelector('button')!;

const get_region_parent = (): Node | null | undefined =>
	document.querySelector('[role="status"]')?.parentNode;

/** Makes `modal` the element's nearest `:modal`, which jsdom never matches. */
const stub_modal = (element: Element, modal: Element): void => {
	element.closest = (selector: string) => (selector.includes(':modal') ? modal : null);
};

describe('announce', () => {
	test('puts the message in an empty region at the end of the page, for a while', () => {
		announce('hi', get_button());
		const region = document.body.lastElementChild!;
		assert.strictEqual(region.getAttribute('role'), 'status');
		assert.strictEqual(region.className, 'sr_only');
		assert.strictEqual(region.textContent, '');
		vi.advanceTimersByTime(100);
		assert.strictEqual(region.textContent, 'hi');
		vi.advanceTimersByTime(5000);
		assert.strictEqual(region.textContent, '');
	});

	test('the same message again empties the one region first', () => {
		announce('hi', get_button());
		vi.advanceTimersByTime(100);
		announce('hi', get_button());
		assert.strictEqual(read_announced(), '');
		vi.advanceTimersByTime(100);
		assert.strictEqual(read_announced(), 'hi');
		assert.lengthOf(document.querySelectorAll('[role="status"]'), 1);
	});

	test('a message replaces one still waiting, whose function then does nothing', () => {
		const take_back = announce('one', get_button());
		vi.advanceTimersByTime(50);
		announce('two', get_button());
		take_back();
		vi.advanceTimersByTime(100);
		assert.strictEqual(read_announced(), 'two');
	});

	test('a message taken back is not said', () => {
		announce('hi', get_button())();
		vi.advanceTimersByTime(100);
		assert.strictEqual(read_announced(), '');
	});

	test("goes in the element's modal dialog, and back to the page after", () => {
		document.body.innerHTML = '<button type="button">a</button><dialog><i></i><b></b></dialog>';
		const dialog = document.querySelector('dialog')!;
		const inner = dialog.querySelector('b')!;
		stub_modal(inner, dialog);
		announce('in', inner);
		assert.deepEqual(
			Array.from(dialog.children, (c) => c.tagName),
			['I', 'DIV', 'B']
		);
		announce('out', get_button());
		assert.strictEqual(get_region_parent(), document.body);
	});

	test("goes in the element's `aria-modal` layer", () => {
		document.body.innerHTML = '<aside aria-modal="true"><button type="button">a</button></aside>';
		announce('in', get_button());
		assert.strictEqual(get_region_parent(), document.querySelector('aside'));
	});

	test('goes at the end of the page when all of it is fullscreen', () => {
		stub_modal(get_button(), document.documentElement);
		announce('in', get_button());
		assert.strictEqual(get_region_parent(), document.body);
	});
});
