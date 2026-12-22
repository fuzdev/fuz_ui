// @vitest-environment jsdom

/**
 * Client-mount tests for `Tabs` and `Tab`: the close button and double click,
 * the fades, and the selected tab scrolling its bar. jsdom lays nothing out,
 * so the scroll tests stub the boxes the components read.
 *
 * @module
 */

import { describe, test, assert, vi, beforeEach, afterEach } from 'vitest';
import { flushSync, mount, unmount } from 'svelte';

vi.mock('$app/state', () => ({ page: { url: new URL('https://fuz.dev/a') } }));

import TabsHarness from './TabsHarness.svelte';

/** Each tab's stubbed width, in a bar `BAR_WIDTH` wide. */
const TAB_WIDTH = 100;
const BAR_WIDTH = 250;
const FADE_WIDTH = 30;

let resized: () => void;
let observed: Array<Element>;

beforeEach(() => {
	observed = [];
	class ResizeObserverMock {
		constructor(callback: () => void) {
			resized = callback;
		}
		observe = (el: Element): void => {
			observed.push(el);
		};
		unobserve = vi.fn();
		disconnect = vi.fn();
	}
	vi.stubGlobal('ResizeObserver', ResizeObserverMock);
});

let cleanup: (() => Promise<void>) | undefined;

afterEach(async () => {
	await cleanup?.();
	cleanup = undefined;
	vi.unstubAllGlobals();
	vi.restoreAllMocks();
});

const mount_tabs = (props: Record<string, unknown>): HTMLElement => {
	const target = document.createElement('div');
	document.body.append(target);
	const component = mount(TabsHarness, { target, props: props as any });
	cleanup = async () => {
		await unmount(component);
		target.remove();
	};
	flushSync();
	const bar = target.querySelector('nav');
	assert.ok(bar);
	return bar;
};

/** Lays the tabs out in a row, as the bar's scroll box holds them. */
const stub_layout = (): void => {
	const index = (el: Element): number =>
		[...el.closest('nav')!.querySelectorAll('.tab')].indexOf(el);
	const stub = (name: string, get: (el: HTMLElement) => unknown): void => {
		vi.spyOn(HTMLElement.prototype, name as any, 'get').mockImplementation(function (
			this: HTMLElement
		) {
			return get(this);
		});
	};
	stub('offsetLeft', (el) => index(el) * TAB_WIDTH);
	stub('offsetWidth', () => TAB_WIDTH);
	stub('offsetParent', (el) => el.parentElement!.closest('nav'));
	vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(BAR_WIDTH);
	vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockImplementation(function (this: Element) {
		return this.querySelectorAll('.tab').length * TAB_WIDTH;
	});
	const { getComputedStyle } = window;
	vi.stubGlobal('getComputedStyle', (el: Element) =>
		el.localName === 'nav'
			? {
					direction: (el as HTMLElement).dir || 'ltr',
					scrollPaddingLeft: `${FADE_WIDTH}px`,
					scrollPaddingRight: `${FADE_WIDTH}px`
				}
			: getComputedStyle(el)
	);
};

const to_tabs = (selected: string): Array<Record<string, unknown>> =>
	['a', 'b', 'c', 'd', 'e'].map((text) => ({
		text,
		href: `/${text}`,
		selected: text === selected
	}));

describe('Tab', () => {
	test('the close button calls onclose', () => {
		const onclose = vi.fn();
		const bar = mount_tabs({ tabs: [{ text: 'a', href: '/a', onclose }] });
		bar.querySelector('button')!.click();
		assert.deepEqual(onclose.mock.calls, [[]]);
	});

	const press_cases: Array<[label: string, detail: number, dbl: boolean, prevented: boolean]> = [
		['the first press keeps its default', 1, true, false],
		['the second press selects no word', 2, true, true],
		['without ondblclick the second press keeps its default', 2, false, false]
	];
	test.each(press_cases)('%s', (_label, detail, dbl, prevented) => {
		const onmousedown = vi.fn();
		const ondblclick = dbl ? vi.fn() : undefined;
		const bar = mount_tabs({ tabs: [{ text: 'a', href: '/a', onmousedown, ondblclick }] });
		const event = new MouseEvent('mousedown', { bubbles: true, cancelable: true, detail });
		bar.querySelector('a')!.dispatchEvent(event);
		assert.strictEqual(event.defaultPrevented, prevented);
		assert.strictEqual(onmousedown.mock.calls.length, 1, 'the caller sees the press too');
	});

	test('a double click calls ondblclick', () => {
		const ondblclick = vi.fn();
		const bar = mount_tabs({ tabs: [{ text: 'a', href: '/a', ondblclick }] });
		bar.querySelector('a')!.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
		assert.strictEqual(ondblclick.mock.calls.length, 1);
	});

	const scroll_cases: Array<[selected: string, from: number, to: number]> = [
		// past the start, where a browser stops at 0 and jsdom doesn't
		['a', 100, -FADE_WIDTH],
		// past the right edge: its own right edge and the fade, less the bar
		['d', 0, 4 * TAB_WIDTH + FADE_WIDTH - BAR_WIDTH],
		// past the left edge: its own left edge, less the fade
		['b', 200, TAB_WIDTH - FADE_WIDTH],
		// in view and clear of both fades
		['c', 150, 150]
	];
	test.each(scroll_cases)('selecting %s scrolls the bar from %i to %i', (selected, from, to) => {
		stub_layout();
		const props = $state({ tabs: to_tabs('') });
		const bar = mount_tabs(props);
		bar.scrollLeft = from;
		props.tabs = to_tabs(selected);
		flushSync();
		assert.strictEqual(bar.scrollLeft, to);
	});

	test('a tab in the wrapper Svelte adds for a CSS variable scrolls the bar too', () => {
		stub_layout();
		const bar = mount_tabs({ tabs: to_tabs('d'), wrapped: true });
		assert.notStrictEqual(bar.querySelector('.tab')?.parentElement, bar);
		assert.strictEqual(bar.scrollLeft, 4 * TAB_WIDTH + FADE_WIDTH - BAR_WIDTH);
	});

	test('a re-render with the same tab selected leaves the bar where the user scrolled it', () => {
		stub_layout();
		const props = $state({ tabs: to_tabs('a') });
		const bar = mount_tabs(props);
		bar.scrollLeft = 200;
		props.tabs = to_tabs('a').map((tab) => ({ ...tab, href: `${tab.href as string}?q` }));
		flushSync();
		assert.strictEqual(bar.querySelector('a')?.getAttribute('href'), '/a?q');
		assert.strictEqual(bar.scrollLeft, 200);
	});
});

describe('Tabs', () => {
	const to_hidden = (bar: HTMLElement): { left: boolean; right: boolean } => {
		flushSync();
		return {
			left: bar.classList.contains('hidden-left'),
			right: bar.classList.contains('hidden-right')
		};
	};

	test('an edge fades while tabs are hidden past it, as the bar scrolls', () => {
		stub_layout();
		const bar = mount_tabs({ tabs: to_tabs('') });
		assert.deepEqual(to_hidden(bar), { left: false, right: true });
		const scroll_to = (left: number): void => {
			bar.scrollLeft = left;
			bar.dispatchEvent(new Event('scroll'));
		};
		scroll_to(100);
		assert.deepEqual(to_hidden(bar), { left: true, right: true });
		scroll_to(5 * TAB_WIDTH - BAR_WIDTH);
		assert.deepEqual(to_hidden(bar), { left: true, right: false });
	});

	test('right to left, `scrollLeft` counts down from the right end', () => {
		stub_layout();
		const bar = mount_tabs({ tabs: to_tabs(''), dir: 'rtl' });
		assert.deepEqual(to_hidden(bar), { left: true, right: false });
		bar.scrollLeft = BAR_WIDTH - 5 * TAB_WIDTH;
		bar.dispatchEvent(new Event('scroll'));
		assert.deepEqual(to_hidden(bar), { left: false, right: true });
	});

	test('the fades follow a resize and a removed tab', async () => {
		stub_layout();
		const props = $state({ tabs: to_tabs('') });
		const bar = mount_tabs(props);
		props.tabs = props.tabs.slice(0, 2);
		flushSync();
		await Promise.resolve(); // the mutation observer's microtask
		assert.deepEqual(to_hidden(bar), { left: false, right: false });

		vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(TAB_WIDTH);
		assert.deepEqual(observed, [bar]);
		resized();
		assert.deepEqual(to_hidden(bar), { left: false, right: true });
	});
});
