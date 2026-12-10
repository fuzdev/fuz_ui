/**
 * @vitest-environment jsdom
 */
import { describe, test, assert, afterEach } from 'vitest';
import { flushSync } from 'svelte';

import Icon from '#lib/Icon.svelte';
import { icon_copy } from '#lib/icons.ts';
import { mount_component, unmount_component } from './test_helpers.ts';

let mounted: { instance: any; container: HTMLElement } | null = null;

afterEach(async () => {
	if (mounted) {
		await unmount_component(mounted.instance, mounted.container);
		mounted = null;
	}
});

const mount_icon = (props: Record<string, any> = {}): SVGSVGElement => {
	mounted = mount_component(Icon as any, { data: icon_copy, ...props });
	flushSync();
	const svg = mounted.container.querySelector('svg');
	assert(svg);
	return svg;
};

describe('Icon', () => {
	test('is text-sized and inline', () => {
		const svg = mount_icon();
		assert.equal(svg.style.width, '1em');
		assert.equal(svg.style.height, '1em');
		assert.ok(svg.classList.contains('inline'));
		assert.equal(svg.style.maxWidth, 'none');
	});

	test('is decorative by default', () => {
		const svg = mount_icon();
		assert.equal(svg.getAttribute('aria-hidden'), 'true');
	});

	test('a label names it, and it is no longer hidden', () => {
		const svg = mount_icon({ label: 'copy the path' });
		assert.notOk(svg.hasAttribute('aria-hidden'));
		assert.equal(svg.getAttribute('aria-label'), 'copy the path');
	});

	test("an aria-label names it too, over the icon data's own label", () => {
		const svg = mount_icon({ 'aria-label': 'copy the path' });
		assert.notOk(svg.hasAttribute('aria-hidden'));
		assert.equal(svg.getAttribute('aria-label'), 'copy the path');
	});

	test('an explicit aria-hidden wins', () => {
		const svg = mount_icon({ 'aria-hidden': 'false' });
		assert.equal(svg.getAttribute('aria-hidden'), 'false');
	});
});
