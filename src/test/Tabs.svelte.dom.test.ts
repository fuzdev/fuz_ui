// @vitest-environment jsdom

/**
 * Client-mount tests for `Tabs` and `Tab`: the close button and where the
 * focus goes after it, the double click, the tooltip of a name cut short, the
 * fades, and the selected tab scrolling its bar. jsdom lays nothing out, so
 * the tests stub the boxes the components read.
 *
 * @module
 */

import { describe, test, assert, vi, beforeAll, afterEach } from 'vitest';
import { flushSync, mount, tick, unmount } from 'svelte';

vi.mock('$app/state', () => ({ page: { url: new URL('https://fuz.dev/a') } }));

import { tooltip } from '#lib/tooltip_state.svelte.ts';
import TabsHarness from './TabsHarness.svelte';

/** Each tab's stubbed width, in a bar `BAR_WIDTH` wide. */
const TAB_WIDTH = 100;
const BAR_WIDTH = 250;
const FADE_WIDTH = 30;

/** Reports a resize of `el`, to whatever measures it. */
let resized: (el: Element) => void;

// once for the file, since Svelte makes one observer and keeps it
beforeAll(() => {
	class ResizeObserverMock {
		constructor(callback: ResizeObserverCallback) {
			resized = (el) => callback([{ target: el } as unknown as ResizeObserverEntry], this);
		}
		observe = vi.fn();
		unobserve = vi.fn();
		disconnect = vi.fn();
	}
	globalThis.ResizeObserver = ResizeObserverMock;
});

let cleanup: (() => Promise<void>) | undefined;

afterEach(async () => {
	await cleanup?.();
	cleanup = undefined;
	vi.unstubAllGlobals();
	vi.restoreAllMocks();
	vi.useRealTimers();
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

/** The element the bar's tabs are in, which is as wide as they are. */
const to_content = (bar: HTMLElement): Element => {
	const content = bar.firstElementChild;
	assert.ok(content);
	return content;
};

/** Lays the tabs out in a row, as the bar's scroll box holds them. */
const stub_layout = (bar_width = BAR_WIDTH): void => {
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
	vi.spyOn(Element.prototype, 'clientWidth', 'get').mockImplementation(function (this: Element) {
		return this.localName === 'nav'
			? bar_width
			: Math.max(bar_width, this.querySelectorAll('.tab').length * TAB_WIDTH);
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

describe('the focus after a close', () => {
	const names = ['a', 'b', 'c'];

	/** A bar of closable tabs, with `close` to do what a press of a tab's close button would. */
	const mount_closable = (
		onclose: (name: string) => void,
		tab_names = names
	): { bar: HTMLElement; press: (name: string) => HTMLElement; remove: (name: string) => void } => {
		const props = $state({
			tabs: tab_names.map((text) => ({
				text,
				href: `/${text}`,
				close_label: `close ${text}`,
				onclose: () => onclose(text)
			}))
		});
		const bar = mount_tabs(props);
		return {
			bar,
			press: (name) => {
				const button = bar.querySelector<HTMLElement>(`[aria-label="close ${name}"]`);
				assert.ok(button);
				button.focus();
				button.click();
				return button;
			},
			remove: (name) => (props.tabs = props.tabs.filter((tab) => tab.text !== name))
		};
	};

	/** The tab whose link has the focus. */
	const to_focused = (): string | undefined =>
		document.activeElement?.matches('.tab-link')
			? document.activeElement.textContent.trim()
			: undefined;

	const cases: Array<[label: string, closed: string, focused: string]> = [
		['the first tab closed', 'a', 'b'],
		['a middle tab closed', 'b', 'c'],
		['the last tab closed', 'c', 'b']
	];
	test.each(cases)('%s', async (_label, closed, focused) => {
		const { press, remove } = mount_closable((name) => remove(name));
		press(closed);
		await tick();
		await tick();
		assert.strictEqual(to_focused(), focused);
	});

	test('a tab scrolls into the bar, and not the page, as it takes the focus', async () => {
		stub_layout();
		const { bar, press, remove } = mount_closable((name) => remove(name), [...names, 'd', 'e']);
		const focus = vi.spyOn(HTMLElement.prototype, 'focus');
		press('c');
		await tick();
		await tick();
		assert.strictEqual(to_focused(), 'd');
		assert.deepEqual(focus.mock.lastCall, [{ preventScroll: true }]);
		// `d` is third once `c` is gone
		assert.strictEqual(bar.scrollLeft, 3 * TAB_WIDTH + FADE_WIDTH - BAR_WIDTH);
	});

	test('a refused close leaves the focus on the button', async () => {
		const { press } = mount_closable(() => {});
		const button = press('b');
		await tick();
		await tick();
		assert.strictEqual(document.activeElement, button);
	});

	test('a delayed close, after a navigation that took the focus away', async () => {
		const { press, remove } = mount_closable(() => {});
		press('b').blur();
		await tick();
		assert.strictEqual(document.activeElement, document.body);
		remove('b');
		await tick();
		await tick();
		assert.strictEqual(to_focused(), 'c');
	});

	test('the focus stays with whatever else has it', async () => {
		const input = document.createElement('input');
		document.body.append(input);
		const { bar, press, remove } = mount_closable(() => {});
		press('b');
		input.focus();
		remove('b');
		await tick();
		await tick();
		assert.strictEqual(bar.querySelectorAll('.tab').length, 2);
		assert.strictEqual(document.activeElement, input);
		input.remove();
	});

	test('a confirm that goes in the same update as the tab', async () => {
		const confirm = document.createElement('button');
		document.body.append(confirm);
		const { press, remove } = mount_closable(() => {});
		press('b');
		confirm.focus();
		remove('b');
		flushSync();
		confirm.remove();
		await tick();
		assert.strictEqual(to_focused(), 'c');
	});

	test('a press that left the focus elsewhere, as in Safari, moves none', async () => {
		const { bar, remove } = mount_closable((name) => remove(name));
		bar.querySelector<HTMLElement>('[aria-label="close b"]')?.click();
		await tick();
		await tick();
		assert.strictEqual(bar.querySelectorAll('.tab').length, 2);
		assert.strictEqual(document.activeElement, document.body);
	});

	test('the only tab closed focuses nothing, not a tab of another bar', async () => {
		const target = document.createElement('div');
		document.body.append(target);
		const other = mount(TabsHarness, {
			target,
			props: { label: 'other', tabs: [{ text: 'x', href: '/x' }] }
		});
		const { bar, press, remove } = mount_closable((name) => remove(name), ['a']);
		press('a');
		await tick();
		await tick();
		assert.isNull(bar.querySelector('.tab'));
		assert.strictEqual(document.activeElement, document.body);
		await unmount(other);
		target.remove();
	});
});

describe('the tooltip of a name', () => {
	/** Hovers the one tab's link past the tooltip's delay, and returns the tooltip that shows. */
	const hover = async (tab: Record<string, unknown>, cut: boolean): Promise<Element | null> => {
		vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(TAB_WIDTH);
		vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockReturnValue(
			cut ? TAB_WIDTH + 1 : TAB_WIDTH
		);
		const bar = mount_tabs({ tabs: [{ text: 'a long name', href: '/b', ...tab }] });
		await tick(); // Svelte adds pointer listeners in a microtask
		const link = bar.querySelector('a');
		assert.ok(link);
		vi.useFakeTimers();
		link.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
		vi.advanceTimersByTime(10_000);
		flushSync();
		vi.useRealTimers();
		return document.querySelector('.tooltip:not([hidden])');
	};

	test('cut short, it shows whole, and to the eye alone', async () => {
		const shown = await hover({}, true);
		assert.ok(shown);
		assert.strictEqual(shown.textContent, 'a long name');
		assert.strictEqual(shown.getAttribute('aria-hidden'), 'true');
		// the link's own text is its name, so nothing repeats it
		assert.deepEqual(document.querySelector('a.tab-link')?.getAttributeNames().sort(), [
			'class',
			'href'
		]);
	});

	test('a name that fits shows none', async () => {
		assert.isNull(await hover({}, false));
	});

	test("the caller's `title` takes its place", async () => {
		assert.isNull(await hover({ title: 'the b page' }, true));
	});

	test("the caller's `tooltip` takes its place", async () => {
		const shown = await hover(tooltip('the b page') as Record<string, unknown>, true);
		assert.strictEqual(shown?.textContent, 'the b page');
		assert.strictEqual(document.querySelectorAll('.tooltip').length, 1);
	});
});

describe('Tabs', () => {
	/** Which ends of the bar fade. The start is the right end when right to left. */
	const to_hidden = (bar: HTMLElement): { start: boolean; end: boolean } => {
		flushSync();
		return {
			start: bar.classList.contains('hidden-start'),
			end: bar.classList.contains('hidden-end')
		};
	};

	const scroll_to = (bar: HTMLElement, left: number): void => {
		bar.scrollLeft = left;
		bar.dispatchEvent(new Event('scroll'));
	};

	const direction_cases: Array<[dir: 'ltr' | 'rtl', sign: number]> = [
		['ltr', 1],
		// `scrollLeft` counts down from the right end
		['rtl', -1]
	];
	test.each(direction_cases)('%s, an end fades while tabs are hidden past it', (dir, sign) => {
		stub_layout();
		const bar = mount_tabs({ tabs: to_tabs(''), dir });
		assert.deepEqual(to_hidden(bar), { start: false, end: true });
		scroll_to(bar, sign * 100);
		assert.deepEqual(to_hidden(bar), { start: true, end: true });
		scroll_to(bar, sign * (5 * TAB_WIDTH - BAR_WIDTH));
		assert.deepEqual(to_hidden(bar), { start: true, end: false });
		// a browser that bounces scrolls past the start
		scroll_to(bar, sign * -20);
		assert.deepEqual(to_hidden(bar), { start: false, end: true });
	});

	test('the start fades from the mount when the selected tab scrolled the bar', () => {
		stub_layout();
		const bar = mount_tabs({ tabs: to_tabs('e') });
		// no scroll event has fired, and jsdom scrolls past the end where a browser stops
		assert.deepEqual(to_hidden(bar), { start: true, end: false });
	});

	test('the fades follow a resize and a removed tab', () => {
		stub_layout();
		const props = $state({ tabs: to_tabs('') });
		const bar = mount_tabs(props);
		scroll_to(bar, 100);
		assert.deepEqual(to_hidden(bar), { start: true, end: true });
		props.tabs = props.tabs.slice(0, 2);
		flushSync();
		resized(to_content(bar));
		// before the scroll event of the browser's own clamp
		assert.deepEqual(to_hidden(bar), { start: false, end: false });

		scroll_to(bar, 0);
		vi.restoreAllMocks();
		stub_layout(TAB_WIDTH);
		resized(bar);
		resized(to_content(bar));
		assert.deepEqual(to_hidden(bar), { start: false, end: true });
	});

	test("the caller's onscroll is called too", () => {
		stub_layout();
		const onscroll = vi.fn();
		const bar = mount_tabs({ tabs: to_tabs(''), onscroll });
		scroll_to(bar, 100);
		assert.strictEqual(onscroll.mock.calls.length, 1);
		assert.deepEqual(to_hidden(bar), { start: true, end: true });
	});

	test('the fade that needs no script goes once the bar is measured', () => {
		stub_layout();
		assert.isFalse(mount_tabs({ tabs: to_tabs('') }).classList.contains('unmeasured'));
	});
});
