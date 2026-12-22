// @vitest-environment jsdom

import { describe, test, assert, vi, beforeEach, afterEach } from 'vitest';

import { load_from_storage, save_to_storage } from '#lib/storage.ts';

beforeEach(() => {
	localStorage.clear();
});

afterEach(() => {
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
});

describe('save_to_storage', () => {
	test('saves a string as is and anything else as JSON', () => {
		save_to_storage('a', 'text');
		save_to_storage('b', { c: 1 }, true);
		assert.strictEqual(localStorage.getItem('a'), 'text');
		assert.deepEqual(load_from_storage('b', true), { c: 1 });
	});

	test('removes the key for null', () => {
		save_to_storage('a', 'text');
		save_to_storage('a', null);
		assert.isNull(localStorage.getItem('a'));
	});

	test('removes the key when the write fails', () => {
		save_to_storage('a', 'old');
		vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
			throw new DOMException('over the quota', 'QuotaExceededError');
		});
		save_to_storage('a', 'new');
		assert.isNull(localStorage.getItem('a'));
	});
});

describe('blocked storage', () => {
	const refuse = (): never => {
		throw new DOMException('denied', 'SecurityError');
	};

	beforeEach(() => {
		vi.stubGlobal('localStorage', {
			getItem: refuse,
			setItem: refuse,
			removeItem: refuse
		});
	});

	test('saving and clearing do nothing', () => {
		assert.doesNotThrow(() => save_to_storage('a', 'text'));
		assert.doesNotThrow(() => save_to_storage('a', null));
	});

	test('loading answers null', () => {
		assert.isNull(load_from_storage('a'));
	});
});
