/**
 * @vitest-environment jsdom
 */
import { describe, test, assert, afterEach } from 'vitest';

import { icon_external_link, icon_link } from '#lib/icons.ts';
import { unmount_component } from './test_helpers.ts';
import { mount_entry, type MountedEntry } from './contextmenu_entry_test_helpers.ts';

let mounted: MountedEntry | null = null;

afterEach(async () => {
	if (mounted) {
		await unmount_component(mounted.instance, mounted.container);
		mounted = null;
	}
});

const mount_link = (link_props: Record<string, any>): HTMLElement => {
	mounted = mount_entry({ link_props });
	return mounted.entry;
};

describe('ContextmenuLinkEntry', () => {
	test.each([
		'/x',
		'./x',
		'x/y',
		'#x',
		'?q=1',
		'mailto:a@b.c',
		'tel:123',
		`${location.origin}/x`,
		`//${location.host}/x`,
		'https://' // no valid url
	])('%s is no link to another site', (href) => {
		const entry = mount_link({ href });
		assert.isNull(entry.getAttribute('rel'));
		assert.equal(entry.querySelector('svg')?.getAttribute('aria-label'), icon_link.label);
	});

	test.each(['https://other.dev/', 'http://other.dev', '//other.dev/x'])(
		'%s is a link to another site',
		(href) => {
			const entry = mount_link({ href });
			assert.equal(entry.getAttribute('rel'), 'noreferrer');
			assert.equal(
				entry.querySelector('svg')?.getAttribute('aria-label'),
				icon_external_link.label
			);
		}
	);

	test('a disabled one has no href, so a click or a middle-click goes nowhere', () => {
		const entry = mount_link({ href: '/x', disabled: true });
		assert.isFalse(entry.hasAttribute('href'));
		assert.equal(entry.getAttribute('aria-disabled'), 'true');
	});

	test('external_rel replaces the default for a link to another site', () => {
		assert.equal(
			mount_link({ href: 'https://other.dev/', external_rel: 'nofollow' }).getAttribute('rel'),
			'nofollow'
		);
	});
});
