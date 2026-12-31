/**
 * @vitest-environment jsdom
 */
import { describe, test, assert, afterEach } from 'vitest';
import { flushSync } from 'svelte';

import DocsSearch from '#lib/DocsSearch.svelte';
import { mount_component, unmount_component } from './test_helpers.ts';

let mounted: ReturnType<typeof mount_component> | null = null;

afterEach(async () => {
	if (mounted) await unmount_component(mounted.instance, mounted.container);
	mounted = null;
});

const setup = (props: Record<string, unknown> = {}) => {
	mounted = mount_component(DocsSearch as any, { module_count: 3, search_query: 'x', ...props });
	flushSync();
	const { container } = mounted;
	const input = container.querySelector('input')!;
	const button = container.querySelector('button')!;
	assert.ok(input);
	assert.ok(button);
	return { container, input, button };
};

describe('DocsSearch', () => {
	test('the input is named by its placeholder alone', () => {
		const { input, button } = setup();
		assert.strictEqual(input.getAttribute('aria-label'), 'search modules and declarations...');
		assert.strictEqual(input.placeholder, 'search modules and declarations...');
		assert.lengthOf(input.labels!, 0);
		assert.isNull(button.closest('label'));
	});

	test('the input takes a placeholder, and a name of its own', () => {
		const { input } = setup({ placeholder: 'find', 'aria-label': 'find a module' });
		assert.strictEqual(input.placeholder, 'find');
		assert.strictEqual(input.getAttribute('aria-label'), 'find a module');
	});

	test('an undefined name keeps the default', () => {
		const { input } = setup({ 'aria-label': undefined });
		assert.strictEqual(input.getAttribute('aria-label'), 'search modules and declarations...');
	});

	test('clearing the query returns the focus to the input', () => {
		const { container, input, button } = setup();
		button.focus();
		button.click();
		flushSync();
		assert.strictEqual(input.value, '');
		assert.isNull(container.querySelector('button'));
		assert.strictEqual(document.activeElement, input);
	});

	test('one status holds the counts as the query changes', () => {
		const { container, button } = setup({ filtered_module_count: 2 });
		const status = container.querySelector('[role="status"]')!;
		assert.strictEqual(status.textContent.trim(), '2 modules found');
		button.click();
		flushSync();
		assert.strictEqual(container.querySelector('[role="status"]'), status);
		assert.strictEqual(status.textContent.trim(), '3 modules');
	});
});
