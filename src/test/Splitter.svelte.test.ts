/**
 * @vitest-environment jsdom
 */
import { describe, test, assert, afterEach, vi } from 'vitest';
import { flushSync, type ComponentProps } from 'svelte';

import Splitter from '#lib/Splitter.svelte';
import { create_keyboard_event, mount_component, unmount_component } from './test_helpers.ts';

type SplitterProps = ComponentProps<typeof Splitter>;

let mounted: { instance: any; container: HTMLElement } | null = null;

const unmount_splitter = async (): Promise<void> => {
	if (!mounted) return;
	const { instance, container } = mounted;
	mounted = null;
	await unmount_component(instance, container);
};

afterEach(async () => {
	await unmount_splitter();
	document.documentElement.removeAttribute('style');
});

/**
 * Mounts a splitter over a caller that holds its size as the component's docs say to: `saved` is
 * `null` for the default, which only the "CSS" knows, and the pane lays out at the preview.
 */
const mount_splitter = (partial: Partial<SplitterProps> = {}, initial: number | null = 300) => {
	const pane = $state({ saved: initial, preview: null as number | null, css_default: 250 });
	const calls: Array<[name: string, size?: number | null]> = [];
	const props: SplitterProps = $state({
		label: 'resize the list',
		min: 200,
		max: 600,
		pane: 'before',
		get size() {
			return pane.preview ?? pane.saved ?? pane.css_default;
		},
		onresize: (size) => {
			calls.push(['resize', size]);
			pane.saved = size;
		},
		onpreview: (size) => {
			calls.push(['preview', size]);
			pane.preview = size;
		},
		onreset: () => {
			calls.push(['reset']);
			pane.saved = null;
		},
		...partial
	});
	mounted = mount_component(Splitter, props);
	flushSync();
	const el = mounted.container.querySelector<HTMLElement>('[role="separator"]')!;
	// jsdom has no pointer capture
	const capture = vi.fn();
	el.setPointerCapture = capture;
	return { el, pane, props, calls, capture };
};

/** Presses a key on `el`, and returns whether the splitter took it. */
const press = (el: HTMLElement, key: string, options: KeyboardEventInit = {}): boolean => {
	const event = create_keyboard_event(key, options);
	el.dispatchEvent(event);
	flushSync();
	return event.defaultPrevented;
};

/** jsdom has no `PointerEvent`, so a `MouseEvent` carries its fields. */
const pointer = (
	el: HTMLElement,
	type: 'down' | 'move' | 'up' | 'cancel',
	position: number,
	{ id = 1, ...options }: MouseEventInit & { id?: number } = {}
): MouseEvent => {
	const event = new MouseEvent(`pointer${type}`, {
		bubbles: true,
		cancelable: true,
		clientX: position,
		clientY: position,
		buttons: type === 'up' ? 0 : 1,
		...options
	});
	Object.defineProperty(event, 'pointerId', { value: id });
	el.dispatchEvent(event);
	flushSync();
	return event;
};

const drag = (el: HTMLElement, ...positions: Array<number>): void => {
	pointer(el, 'down', positions[0]!);
	for (const position of positions.slice(1)) pointer(el, 'move', position);
	pointer(el, 'up', positions.at(-1)!);
};

const dblclick = (el: HTMLElement): void => {
	el.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
	flushSync();
};

const attr = (el: HTMLElement, name: string): string | null => el.getAttribute(name);

describe('Splitter attributes', () => {
	test('is a focusable, named separator with its orientation, pane, and bounds', () => {
		const { el, props } = mount_splitter({ 'aria-controls': 'list' });
		assert.strictEqual(el.tabIndex, 0);
		assert.strictEqual(attr(el, 'aria-label'), 'resize the list');
		assert.strictEqual(attr(el, 'aria-orientation'), 'vertical');
		assert.strictEqual(attr(el, 'aria-controls'), 'list');
		assert.strictEqual(attr(el, 'aria-valuenow'), '300');
		assert.strictEqual(attr(el, 'aria-valuemin'), '200');
		assert.strictEqual(attr(el, 'aria-valuemax'), '600');
		props.orientation = 'horizontal';
		flushSync();
		assert.strictEqual(attr(el, 'aria-orientation'), 'horizontal');
	});

	test('its values are whole pixels in order, whatever the props are', () => {
		const { el, props } = mount_splitter({ size: 300.4, min: 200.2, max: 600.8 });
		const values = () =>
			['aria-valuemin', 'aria-valuenow', 'aria-valuemax'].map((name) => Number(attr(el, name)));
		assert.deepEqual(values(), [201, 300, 600]);
		// a container too small for both panes, and a size saved in a larger one
		props.max = 100;
		flushSync();
		assert.deepEqual(values(), [201, 201, 201]);
	});

	test('passes the other props to the separator', () => {
		const { el } = mount_splitter({
			id: 'a',
			class: 'b',
			'aria-valuetext': 'half'
		});
		assert.strictEqual(el.id, 'a');
		assert.isTrue(el.classList.contains('splitter'));
		assert.isTrue(el.classList.contains('b'));
		assert.strictEqual(attr(el, 'aria-valuetext'), 'half');
	});
});

describe('Splitter keys', () => {
	const cases: Array<
		[
			label: string,
			partial: Partial<SplitterProps>,
			rtl: boolean,
			grow: string,
			shrink: string,
			others: [string, string]
		]
	> = [
		['before', {}, false, 'ArrowRight', 'ArrowLeft', ['ArrowUp', 'ArrowDown']],
		['after', { pane: 'after' }, false, 'ArrowLeft', 'ArrowRight', ['ArrowUp', 'ArrowDown']],
		['before, rtl', {}, true, 'ArrowLeft', 'ArrowRight', ['ArrowUp', 'ArrowDown']],
		['after, rtl', { pane: 'after' }, true, 'ArrowRight', 'ArrowLeft', ['ArrowUp', 'ArrowDown']],
		[
			'above',
			{ orientation: 'horizontal' },
			false,
			'ArrowDown',
			'ArrowUp',
			['ArrowLeft', 'ArrowRight']
		],
		[
			'below, rtl',
			{ orientation: 'horizontal', pane: 'after' },
			true,
			'ArrowUp',
			'ArrowDown',
			['ArrowLeft', 'ArrowRight']
		]
	];
	test.each(cases)(
		'the arrows move the boundary the way they point: %s',
		(_label, partial, rtl, grow, shrink, others) => {
			if (rtl) document.documentElement.style.direction = 'rtl';
			const { el, pane, calls } = mount_splitter(partial);
			assert.isTrue(press(el, grow));
			assert.strictEqual(pane.saved, 316);
			assert.isTrue(press(el, shrink, { shiftKey: true }));
			assert.strictEqual(pane.saved, 316 - 64);
			for (const key of others) assert.isFalse(press(el, key), key);
			assert.deepEqual(calls, [
				['resize', 316],
				['resize', 252]
			]);
		}
	);

	test('Home and End go to the bounds, and the arrows stop there', () => {
		const { el, calls } = mount_splitter({ min: 199.5, max: 600.5 });
		press(el, 'End');
		assert.isTrue(press(el, 'ArrowRight'), 'still its key, so the page does not scroll');
		press(el, 'Home');
		press(el, 'ArrowLeft');
		press(el, 'Home');
		press(el, 'ArrowRight');
		assert.deepEqual(calls, [
			['resize', 600],
			['resize', 200],
			['resize', 216]
		]);
	});

	test('a fractional size steps to whole pixels', () => {
		const { el, calls } = mount_splitter({}, 300.4);
		press(el, 'ArrowRight');
		assert.deepEqual(calls, [['resize', 316]]);
	});

	test('leaves other keys and modified ones alone', () => {
		const { el, calls } = mount_splitter();
		const others: Array<[key: string, options?: KeyboardEventInit]> = [
			['a'],
			['Tab'],
			['Escape'],
			['PageDown'],
			['ArrowRight', { ctrlKey: true }],
			['ArrowRight', { altKey: true }],
			['Home', { metaKey: true }],
			['End', { shiftKey: true }],
			['Enter', { ctrlKey: true }],
			['Enter', { shiftKey: true }]
		];
		for (const [key, options] of others) {
			assert.isFalse(press(el, key, options), `${key} ${JSON.stringify(options)}`);
		}
		assert.deepEqual(calls, []);
	});

	test('keeps its keys from a listener around it', () => {
		const { el } = mount_splitter();
		const onkeydown = vi.fn();
		window.addEventListener('keydown', onkeydown);
		press(el, 'ArrowRight');
		assert.strictEqual(onkeydown.mock.calls.length, 0);
		press(el, 'a');
		assert.strictEqual(onkeydown.mock.calls.length, 1);
		window.removeEventListener('keydown', onkeydown);
	});
});

describe('Splitter drags', () => {
	test('previews each size, then resizes once', () => {
		const { el, pane, calls, capture } = mount_splitter();
		const down = pointer(el, 'down', 100);
		assert.isTrue(down.defaultPrevented, 'no text selection starts');
		assert.deepEqual(capture.mock.calls, [[1]]);
		pointer(el, 'move', 130);
		assert.strictEqual(pane.saved, 300);
		assert.strictEqual(attr(el, 'aria-valuenow'), '330');
		pointer(el, 'move', 150);
		pointer(el, 'up', 150);
		pointer(el, 'move', 170);
		assert.deepEqual(calls, [
			['preview', 330],
			['preview', 350],
			['preview', null],
			['resize', 350]
		]);
	});

	test('its value follows the drag when the size does not', () => {
		const { el } = mount_splitter({ size: 300 });
		pointer(el, 'down', 100);
		pointer(el, 'move', 130);
		assert.strictEqual(attr(el, 'aria-valuenow'), '330');
		pointer(el, 'cancel', 130);
		assert.strictEqual(attr(el, 'aria-valuenow'), '300');
	});

	test('works for a caller that sets its size in the preview', () => {
		const { el, pane, calls } = mount_splitter({
			onpreview: (size) => {
				if (size !== null) pane.saved = size;
			}
		});
		drag(el, 100, 130, 150);
		assert.strictEqual(pane.saved, 350);
		assert.deepEqual(calls, [['resize', 350]]);
	});

	test('works without onpreview', () => {
		const { el, calls } = mount_splitter({ onpreview: undefined });
		drag(el, 100, 150);
		assert.deepEqual(calls, [['resize', 350]]);
	});

	test.each([
		['before', {}, false, 40],
		['after', { pane: 'after' }, false, -40],
		['before, rtl', {}, true, -40],
		['after, rtl', { pane: 'after' }, true, 40],
		['above, rtl', { orientation: 'horizontal' }, true, 40],
		['below', { orientation: 'horizontal', pane: 'after' }, false, -40]
	] as Array<[string, Partial<SplitterProps>, boolean, number]>)(
		'grows the pane away from its side: %s',
		(_label, partial, rtl, distance) => {
			if (rtl) document.documentElement.style.direction = 'rtl';
			const { el, pane } = mount_splitter(partial);
			drag(el, 500, 500 + distance);
			assert.strictEqual(pane.saved, 340);
		}
	);

	test('reads only its own axis', () => {
		const { el, calls } = mount_splitter({ orientation: 'horizontal' });
		pointer(el, 'down', 100);
		pointer(el, 'move', 900, { clientY: 100 });
		pointer(el, 'up', 900, { clientY: 100 });
		assert.deepEqual(calls, []);
	});

	test('stops at the bounds, in whole pixels', () => {
		const { el, calls } = mount_splitter();
		// a second move past a bound previews nothing new
		drag(el, 100, 9000, 9100, 110.4, -9000);
		assert.deepEqual(calls, [
			['preview', 600],
			['preview', 310],
			['preview', 200],
			['preview', null],
			['resize', 200]
		]);
	});

	test('resizes nothing when it ends where it started', () => {
		const { el, calls } = mount_splitter();
		drag(el, 100, 150, 100);
		assert.deepEqual(calls, [
			['preview', 350],
			['preview', 300],
			['preview', null]
		]);
	});

	test('a press that barely moves is not a drag', () => {
		const { el, calls } = mount_splitter();
		drag(el, 100, 101, 98);
		assert.deepEqual(calls, []);
		// past the threshold it counts from the press, and can come back within it
		drag(el, 100, 103, 101);
		assert.deepEqual(calls, [
			['preview', 303],
			['preview', 301],
			['preview', null],
			['resize', 301]
		]);
	});

	test.each([
		['a pointercancel', (el: HTMLElement) => pointer(el, 'cancel', 150)],
		['Escape', () => press(document.body, 'Escape')],
		['a move with the button up', (el: HTMLElement) => pointer(el, 'move', 160, { buttons: 0 })],
		[
			'a lost capture',
			(el: HTMLElement) => {
				const event = new MouseEvent('lostpointercapture', { bubbles: true });
				Object.defineProperty(event, 'pointerId', { value: 1 });
				el.dispatchEvent(event);
				flushSync();
			}
		]
	])('%s cancels it', (_label, cancel) => {
		const { el, pane, calls } = mount_splitter();
		pointer(el, 'down', 100);
		pointer(el, 'move', 150);
		cancel(el);
		pointer(el, 'move', 170);
		pointer(el, 'up', 170);
		assert.deepEqual(calls, [
			['preview', 350],
			['preview', null]
		]);
		assert.strictEqual(pane.saved, 300);
	});

	test('Escape is its own only during a drag', () => {
		const { el } = mount_splitter();
		assert.isFalse(press(document.body, 'Escape'));
		pointer(el, 'down', 100);
		assert.isFalse(press(document.body, 'a'));
		assert.isTrue(press(document.body, 'Escape'));
		assert.isFalse(press(document.body, 'Escape'));
	});

	test('an unmount cancels it', async () => {
		const { el, calls } = mount_splitter();
		pointer(el, 'down', 100);
		pointer(el, 'move', 150);
		await unmount_splitter();
		assert.deepEqual(calls, [
			['preview', 350],
			['preview', null]
		]);
	});

	test('the Escape that cancels it reaches no listener on the document', () => {
		const { el } = mount_splitter();
		const onkeydown = vi.fn();
		document.addEventListener('keydown', onkeydown);
		pointer(el, 'down', 100);
		press(el, 'Escape');
		assert.strictEqual(onkeydown.mock.calls.length, 0);
		press(el, 'Escape');
		assert.strictEqual(onkeydown.mock.calls.length, 1);
		document.removeEventListener('keydown', onkeydown);
	});

	test('its keys do nothing until it ends', () => {
		const { el, calls } = mount_splitter();
		pointer(el, 'down', 100);
		pointer(el, 'move', 150);
		for (const key of ['ArrowRight', 'Home', 'Enter']) press(el, key);
		pointer(el, 'up', 150);
		press(el, 'ArrowRight');
		assert.deepEqual(calls, [
			['preview', 350],
			['preview', null],
			['resize', 350],
			['resize', 366]
		]);
	});

	test('ends within the bounds of then', () => {
		const { el, props, calls } = mount_splitter();
		pointer(el, 'down', 100);
		pointer(el, 'move', 200);
		props.max = 350;
		pointer(el, 'up', 200);
		assert.deepEqual(calls.at(-1), ['resize', 350]);
		// back at the size it started from
		props.max = 600;
		pointer(el, 'down', 100);
		pointer(el, 'move', 200);
		props.max = 350;
		pointer(el, 'up', 200);
		assert.deepEqual(calls.at(-1), ['preview', null]);
	});

	test('resizes nothing when a fractional size ends where it started', () => {
		const { el, calls } = mount_splitter({}, 300.4);
		drag(el, 100, 150, 100);
		assert.deepEqual(calls.at(-1), ['preview', null]);
	});

	test('ignores other buttons and other pointers', () => {
		const { el, calls } = mount_splitter();
		pointer(el, 'down', 100, { button: 2 });
		pointer(el, 'move', 150);
		pointer(el, 'up', 150);
		assert.deepEqual(calls, []);
		pointer(el, 'down', 100);
		pointer(el, 'down', 500, { id: 2 });
		pointer(el, 'move', 540, { id: 2 });
		pointer(el, 'up', 540, { id: 2 });
		pointer(el, 'cancel', 540, { id: 2 });
		assert.deepEqual(calls, []);
		pointer(el, 'move', 110);
		pointer(el, 'up', 110);
		assert.strictEqual(calls.length, 3);
	});

	test('shows while it lasts', () => {
		const { el } = mount_splitter();
		pointer(el, 'down', 100);
		assert.isTrue(el.classList.contains('dragging'));
		pointer(el, 'up', 100);
		assert.isFalse(el.classList.contains('dragging'));
	});
});

describe.each([
	['Enter', (el: HTMLElement) => void press(el, 'Enter')],
	['a double click', dblclick]
])('Splitter reset by %s', (_label, toggle) => {
	test('resets, restores, and resets again', () => {
		const { el, pane, calls } = mount_splitter();
		toggle(el);
		assert.isNull(pane.saved);
		toggle(el);
		assert.strictEqual(pane.saved, 300);
		toggle(el);
		assert.isNull(pane.saved);
		toggle(el);
		assert.deepEqual(calls, [['reset'], ['resize', 300], ['reset'], ['resize', 300]]);
	});

	test('a drag or a key that moves it forgets the size before', () => {
		const { el, calls } = mount_splitter();
		toggle(el);
		drag(el, 100, 150);
		toggle(el);
		press(el, 'ArrowRight');
		toggle(el);
		toggle(el);
		assert.deepEqual(
			calls.filter(([name]) => name !== 'preview'),
			// 250 is the default
			[['reset'], ['resize', 300], ['reset'], ['resize', 266], ['reset'], ['resize', 266]]
		);
	});

	test('a cancelled drag or a key that moves nothing keeps it', () => {
		const { el, pane } = mount_splitter();
		pane.css_default = 200;
		toggle(el);
		pointer(el, 'down', 100);
		pointer(el, 'move', 150);
		pointer(el, 'cancel', 150);
		press(el, 'Home');
		assert.isNull(pane.saved);
		toggle(el);
		assert.strictEqual(pane.saved, 300);
	});

	test('never pins a default it was at already', () => {
		const { el, pane, calls } = mount_splitter({}, null);
		pane.css_default = 250.4;
		toggle(el);
		toggle(el);
		toggle(el);
		assert.deepEqual(calls, [['reset'], ['reset'], ['reset']]);
	});

	test('restores within the bounds of now, and not to where it is', () => {
		const { el, props, pane, calls } = mount_splitter();
		toggle(el);
		props.max = 280;
		toggle(el);
		toggle(el);
		props.max = 250;
		toggle(el);
		assert.deepEqual(calls, [['reset'], ['resize', 280], ['reset'], ['reset']]);
		assert.isNull(pane.saved);
	});

	test('does nothing without onreset', () => {
		const { el, calls } = mount_splitter({ onreset: undefined });
		toggle(el);
		assert.deepEqual(calls, []);
		assert.isFalse(press(el, 'Enter'));
	});
});

test('a held Enter resets once', () => {
	const { el, calls } = mount_splitter();
	assert.isTrue(press(el, 'Enter'));
	assert.isTrue(press(el, 'Enter', { repeat: true }));
	assert.deepEqual(calls, [['reset']]);
});
