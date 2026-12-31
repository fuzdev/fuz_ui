// @vitest-environment jsdom

import { describe, test, assert, afterEach, beforeEach, vi } from 'vitest';
import { flushSync } from 'svelte';

import { DocsLinks } from '#lib/docs_helpers.svelte.ts';
import { create_intersection_observer_mock } from './docs_test_helpers.ts';
import DocsPageLinksHarness from './DocsPageLinksHarness.svelte';
import TomeSectionHeaderHarness from './TomeSectionHeaderHarness.svelte';
import { mount_component, unmount_component } from './test_helpers.ts';

const mock_page = vi.hoisted(() => ({ url: new URL('https://fuz.test/docs/a') }));
vi.mock('$app/state', () => ({ page: mock_page }));
vi.mock('$app/paths', () => ({ resolve: (path: string) => path }));

let intersection: ReturnType<typeof create_intersection_observer_mock>;
let mounted: { instance: any; container: HTMLElement } | null = null;

beforeEach(() => {
	mock_page.url = new URL('https://fuz.test/docs/a');
	intersection = create_intersection_observer_mock();
	vi.stubGlobal('IntersectionObserver', intersection.IntersectionObserver);
});

afterEach(async () => {
	if (mounted) {
		await unmount_component(mounted.instance, mounted.container);
		mounted = null;
	}
	vi.unstubAllGlobals();
	vi.restoreAllMocks();
});

const mount_headers = (
	props: {
		initial_texts?: Array<string>;
		inner_texts?: Array<string>;
		keep_headers?: boolean;
	} = {}
): { docs_links: DocsLinks; set_texts: (texts: Array<string>) => void } => {
	const docs_links = new DocsLinks();
	mounted = mount_component(TomeSectionHeaderHarness as any, { docs_links, ...props });
	flushSync();
	return {
		docs_links,
		set_texts: (texts) => {
			mounted!.instance.set_texts(texts);
			flushSync();
		}
	};
};

const get_texts = (docs_links: DocsLinks): Array<string> =>
	docs_links.docs_links.map((l) => l.text);

describe('TomeSectionHeader', () => {
	const cases: Array<[pathname: string, expected: Array<string>]> = [
		['/docs/a', ['Section']],
		['/docs/a/', ['Section']],
		['/docs', []],
		['/docs/', []]
	];
	test.each(cases)('its page links at %s', (pathname, expected) => {
		mock_page.url = new URL(pathname, 'https://fuz.test');
		assert.deepEqual(get_texts(mount_headers().docs_links), expected);
	});

	test('its heading and its page link nest as its section does', () => {
		const docs_links = new DocsLinks();
		mounted = mount_component(DocsPageLinksHarness as any, { docs_links });
		flushSync();
		const links = docs_links.docs_links;
		assert.deepEqual(
			links.map((l) => [l.text, l.depth, l.parent_id]),
			[
				['a', 1, undefined],
				['First', 1, undefined],
				['Nested', 2, links[1]!.id],
				['Second', 1, undefined]
			]
		);
		assert.deepEqual(
			Array.from(mounted.container.querySelectorAll('.tome-section-header'), (h) => h.localName),
			['h2', 'h3', 'h2']
		);
	});

	test('one that unmounts can mount again', () => {
		const { docs_links, set_texts } = mount_headers();
		set_texts([]);
		assert.lengthOf(docs_links.docs_links, 0);
		set_texts(['Section']);
		assert.lengthOf(docs_links.docs_links, 1);
	});

	test('one can replace another, whose page link it takes the place of', () => {
		const { docs_links, set_texts } = mount_headers({ initial_texts: ['One'] });
		const { id } = docs_links.docs_links[0]!;
		set_texts(['Two']);
		assert.deepEqual(get_texts(docs_links), ['Two']);
		assert.strictEqual(docs_links.docs_links[0]!.id, id);
		set_texts(['One']);
		assert.deepEqual(get_texts(docs_links), ['One']);
	});

	test('a second in the same section throws', () => {
		assert.throws(
			() => mount_headers({ initial_texts: ['One', 'Two'] }),
			'`TomeSection` already has header "One", cannot add "Two"'
		);
	});

	test('a second added later throws', () => {
		const { set_texts } = mount_headers({ initial_texts: ['One'] });
		assert.throws(
			() => set_texts(['One', 'Two']),
			'`TomeSection` already has header "One", cannot add "Two"'
		);
	});

	test('unmounting removes the page link', async () => {
		const { docs_links } = mount_headers();
		await unmount_component(mounted!.instance, mounted!.container);
		mounted = null;
		assert.lengthOf(docs_links.docs_links, 0);
	});

	describe('the section in view', () => {
		const onscreen = (docs_links: DocsLinks): Array<string> => [...docs_links.fragments_onscreen];

		test('is highlighted until it leaves', () => {
			const { docs_links } = mount_headers();
			assert.isEmpty(onscreen(docs_links));
			intersection.report(true);
			assert.deepEqual(onscreen(docs_links), ['Section']);
			intersection.report(false);
			assert.isEmpty(onscreen(docs_links));
		});

		test.each([
			['renamed', true],
			['replaced', false]
		])('follows its header %s', (_label, keep_headers) => {
			const { docs_links, set_texts } = mount_headers({ initial_texts: ['One'], keep_headers });
			intersection.report(true);
			set_texts(['Two']);
			assert.deepEqual(onscreen(docs_links), ['Two']);
			assert.deepEqual(get_texts(docs_links), ['Two']);
			set_texts([]);
			assert.isEmpty(onscreen(docs_links));
			set_texts(['Three']);
			assert.deepEqual(onscreen(docs_links), ['Three']);
			intersection.report(false);
			assert.isEmpty(onscreen(docs_links));
		});

		test('is no longer once it unmounts', async () => {
			const { docs_links } = mount_headers();
			intersection.report(true);
			await unmount_component(mounted!.instance, mounted!.container);
			mounted = null;
			assert.isEmpty(onscreen(docs_links));
		});

		test('without a header logs that it needs one', () => {
			const error = vi.spyOn(console, 'error').mockImplementation(() => {});
			mount_headers({ initial_texts: [] });
			intersection.report(true);
			assert.deepEqual(error.mock.calls, [
				["`TomeSection` has no `TomeSectionHeader`, so it's missing from the page links"]
			]);
		});

		test('without a header names the sections inside it', () => {
			const error = vi.spyOn(console, 'error').mockImplementation(() => {});
			const { docs_links } = mount_headers({ initial_texts: [], inner_texts: ['One', 'Two'] });
			assert.isEmpty(get_texts(docs_links));
			intersection.report(true);
			assert.include(
				error.mock.calls.map(([message]) => message),
				'`TomeSection` has no `TomeSectionHeader`, so it\'s missing from the page links, and so are the sections inside it: "One", "Two"'
			);
		});
	});
});
