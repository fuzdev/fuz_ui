// @vitest-environment jsdom

/**
 * Tests for the top layer helpers: which layer an element is in, putting a
 * surface in one, and which modal counts as the top one.
 *
 * @module
 */

import { describe, test, assert, vi, beforeEach, afterEach } from 'vitest';

import {
	focus_is_in_or_lost,
	get_focused_element,
	insert_in_layer,
	modal_excludes,
	to_enclosing_layer
} from '#lib/top_layer.ts';

describe('to_enclosing_layer', () => {
	test('finds the nearest dialog or popover', () => {
		const dialog = document.createElement('dialog');
		const popover = document.createElement('div');
		popover.setAttribute('popover', 'manual');
		const element = document.createElement('p');
		assert.isNull(to_enclosing_layer(element));
		assert.isNull(to_enclosing_layer(null));
		dialog.append(element);
		assert.strictEqual(to_enclosing_layer(element), dialog);
		popover.append(element);
		dialog.append(popover);
		assert.strictEqual(to_enclosing_layer(element), popover);
	});
});

test('get_focused_element finds the one in nested shadow roots', () => {
	const host = document.createElement('div');
	const inner_host = document.createElement('div');
	const input = document.createElement('input');
	host.attachShadow({ mode: 'open' }).append(inner_host);
	inner_host.attachShadow({ mode: 'open' }).append(input);
	document.body.append(host);
	assert.strictEqual(get_focused_element(), document.body);
	input.focus();
	assert.strictEqual(document.activeElement, host);
	assert.strictEqual(get_focused_element(), input);
	host.remove();
});

test('focus_is_in_or_lost', () => {
	const layer = document.createElement('div');
	const inner = document.createElement('button');
	const outer = document.createElement('button');
	layer.append(inner);
	document.body.append(layer, outer);
	assert.isTrue(focus_is_in_or_lost(layer), 'nothing has the focus');
	outer.focus();
	assert.isFalse(focus_is_in_or_lost(layer));
	inner.focus();
	assert.isTrue(focus_is_in_or_lost(layer));
	layer.remove();
	assert.isTrue(focus_is_in_or_lost(layer), 'the focused element is gone');
	outer.remove();
});

describe('insert_in_layer', () => {
	let layer: HTMLElement;
	let surface: HTMLElement;
	const names = (): Array<string> => [...layer.children].map((child) => child.localName);

	beforeEach(() => {
		layer = document.createElement('div');
		surface = document.createElement('span');
	});

	test('goes ahead of the last element', () => {
		layer.append(document.createElement('h2'), document.createElement('p'));
		insert_in_layer(layer, surface);
		assert.deepStrictEqual(names(), ['h2', 'span', 'p']);
	});

	test('in place already, it stays; left at the end, it moves back', () => {
		const p = document.createElement('p');
		layer.append(document.createElement('h2'), surface, p);
		insert_in_layer(layer, surface);
		assert.deepStrictEqual(names(), ['h2', 'span', 'p']);
		p.remove();
		insert_in_layer(layer, surface);
		assert.deepStrictEqual(names(), ['span', 'h2']);
	});

	test('an empty layer takes it', () => {
		insert_in_layer(layer, surface);
		insert_in_layer(layer, surface);
		assert.deepStrictEqual(names(), ['span']);
	});
});

// jsdom never matches `:modal`, so each test names the elements that do
describe('modal_excludes', () => {
	let first: HTMLElement;
	let second: HTMLElement;
	let in_first: HTMLButtonElement;
	let in_second: HTMLButtonElement;
	let outside: HTMLButtonElement;
	let modals: Array<Element>;

	beforeEach(() => {
		first = document.createElement('div');
		second = document.createElement('div');
		in_first = document.createElement('button');
		in_second = document.createElement('button');
		outside = document.createElement('button');
		first.append(in_first);
		second.append(in_second);
		document.body.append(first, second, outside);
		modals = [];
		vi.spyOn(document, 'querySelector').mockImplementation(() => modals[0] ?? null);
		vi.spyOn(Element.prototype, 'closest').mockImplementation(function (this: Element) {
			return modals.find((modal) => modal.contains(this)) ?? null;
		});
	});

	afterEach(() => {
		vi.restoreAllMocks();
		first.remove();
		second.remove();
		outside.remove();
	});

	test('with no modal open, nothing is excluded', () => {
		assert.isFalse(modal_excludes(outside));
		assert.isFalse(modal_excludes(null));
	});

	test('a modal excludes what it does not contain', () => {
		modals = [first];
		assert.isFalse(modal_excludes(in_first));
		assert.isTrue(modal_excludes(outside));
		assert.isTrue(modal_excludes(null));
	});

	test('of two modals, the one with the focus is the top one', () => {
		modals = [first, second];
		in_second.focus();
		assert.isTrue(modal_excludes(in_first));
		assert.isFalse(modal_excludes(in_second));
	});

	test('with the focus in neither, the one the element is in counts as the top one', () => {
		modals = [first, second];
		assert.isFalse(modal_excludes(in_second));
		assert.isTrue(modal_excludes(outside));
	});
});
