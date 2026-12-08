/**
 * Server-render tests for the docs and API components' labels: they read the
 * labels set above them, and a section header whose text is a label keeps
 * its English fragment, so a link to it holds across languages.
 *
 * @module
 */

import { describe, test, assert, vi } from 'vitest';
import { render } from 'svelte/server';

import { FUZ_UI_LABELS_EN, type FuzUiLabels } from '#lib/fuz_ui_labels.ts';
import LabelsDocsHarness from './LabelsDocsHarness.svelte';
import LabelsApiModuleHarness from './LabelsApiModuleHarness.svelte';

// `TomeSectionHeader` reads the page's URL
vi.mock('$app/state', () => ({ page: { url: new URL('https://fuz.test/docs/api') } }));

/** Labels that name their key and values, so a test sees which label rendered. */
const LABELS_XX = Object.fromEntries(
	Object.keys(FUZ_UI_LABELS_EN).map((key) => [
		key,
		(params?: Record<string, unknown>) =>
			params ? `xx:${key}:${Object.values(params).join(',')}` : `xx:${key}`
	])
) as unknown as FuzUiLabels;

const render_body = (labels: FuzUiLabels): string =>
	render(LabelsDocsHarness, { props: { labels } }).body.replace(/<!--[^>]*-->/g, '');

describe('docs and API labels', () => {
	test('English by default, as the components read before', () => {
		const body = render_body(FUZ_UI_LABELS_EN);
		assert.include(body, '>Modules</div>');
		assert.include(body, 'No modules match your search.');
		assert.include(body, 'placeholder="search modules and declarations..."');
		assert.include(body, '<p>1 module · 3 declarations</p>');
		assert.include(body, '<p>1 module · 2 declarations found</p>');
		assert.include(body, '<p>2 modules found</p>');
		assert.include(body, 'href="#Modules"');
		assert.include(body, 'class="paste-from-clipboard ">paste</button>');
		assert.include(body, '<p>redirect to <a href="https://fuz.test/x">fuz.test/x</a></p>');
		assert.include(body, 'aria-controls="s1-aside">menu <span');
	});

	test('the labels set above them, with the section fragment kept English', () => {
		const body = render_body(LABELS_XX);
		assert.include(body, '>xx:api_modules</div>');
		assert.include(body, 'xx:api_no_modules_match');
		assert.include(body, 'placeholder="xx:docs_search_placeholder"');
		assert.include(body, '<p>xx:api_module_count:1 · xx:api_declaration_count:3</p>');
		// "found" ends the line on the last count, which a translation inflects it with
		assert.include(body, '<p>xx:api_module_count:1 · xx:docs_search_found_declarations:2</p>');
		assert.include(body, '<p>xx:docs_search_found_modules:2</p>');
		assert.include(body, 'class="paste-from-clipboard ">xx:paste</button>');
		assert.include(body, '<p>xx:redirect_to:<a href="https://fuz.test/x">fuz.test/x</a></p>');
		assert.include(body, 'aria-controls="s1-aside">xx:column_layout_toggle <span');
		assert.include(body, 'href="#Modules"');
		assert.include(body, 'id="Modules"');
		assert.notInclude(body, 'No modules match');
		assert.notInclude(body, 'xx:api_modules"');
	});
});

describe("ApiModule's labels", () => {
	const render_module = (labels: FuzUiLabels): { head: string; body: string } => {
		const { head, body } = render(LabelsApiModuleHarness, { props: { labels } });
		return { head, body: body.replace(/<!--[^>]*-->/g, '') };
	};

	test('English by default, with the page title on one line', () => {
		const { head, body } = render_module(FUZ_UI_LABELS_EN);
		assert.include(head, '<title>a.ts - API docs - pkg</title>');
		assert.include(
			body,
			'<p class="mb_sm">everything from <a class="module-link chip " href="/docs/api/b.ts">b.ts</a></p>'
		);
		assert.include(body, '<p class="mb_sm">everything from <code>ext</code></p>');
		assert.include(body, '<p class="mb_sm">from <code>ext2</code></p>');
		assert.include(body, '<small>type</small>X');
		assert.include(body, '<small>Z as</small>Y');
		assert.include(body, 'href="#Re-exports"');
	});

	test("the re-export lines split around their module, in the label's order", () => {
		const reordered: FuzUiLabels = {
			...LABELS_XX,
			api_everything_from: ({ module }) => `${module} <- xx:everything`,
			api_from: ({ module }) => `${module} <- xx:from`
		};
		const { head, body } = render_module(reordered);
		assert.include(head, '<title>xx:api_module_title:a.ts,pkg</title>');
		assert.include(
			body,
			'<p class="mb_sm"><a class="module-link chip " href="/docs/api/b.ts">b.ts</a> &lt;- xx:everything</p>'
		);
		assert.include(body, '<p class="mb_sm"><code>ext</code> &lt;- xx:everything</p>');
		assert.include(
			body,
			'<p class="mb_sm"><a class="module-link chip " href="/docs/api/b.ts">b.ts</a> &lt;- xx:from</p>'
		);
		assert.include(body, '<p class="mb_sm"><code>ext2</code> &lt;- xx:from</p>');
		assert.include(body, '<small>xx:api_re_export_type</small>X');
		assert.include(body, '<small>xx:api_original_name:Z</small>Y');
		assert.include(body, '>xx:api_re_exports</div>');
		assert.include(body, 'href="#Re-exports"');
	});
});
