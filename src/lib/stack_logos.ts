/**
 * Icons and name colors for the pieces of the Fuz stack page
 * (https://www.fuz.dev/stack), keyed by the page's names: a logo from
 * `logos.ts`, or a glyph for a piece without one, and the color class of its
 * name, from `project_items` or, for a piece `ProjectLinks` doesn't list,
 * its own.
 *
 * @module
 */

import type { SvgData } from './svg.ts';
import { project_items } from './projects.ts';
import {
	logo_docs_fuz_dev,
	logo_fuz,
	logo_fuz_app,
	logo_fuz_blog,
	logo_fuz_code,
	logo_fuz_css,
	logo_fuz_repos,
	logo_fuz_schema,
	logo_fuz_template,
	logo_fuz_ui,
	logo_fuz_util,
	logo_gro,
	logo_mdz,
	logo_svelte_docinfo,
	logo_tsv,
	logo_zzz,
	logo_zervo,
	logo_cord,
	logo_zap,
	logo_fuz_forge,
	logo_corpora,
	logo_pglet
} from './logos.ts';

/** Each piece's icon: svg data, or a glyph. */
export const stack_icons: Readonly<Record<string, SvgData | string>> = {
	cord: logo_cord,
	zzz: logo_zzz,
	zervo: logo_zervo,
	fuz_forge: logo_fuz_forge,
	fuz: logo_fuz,
	fuz_app: logo_fuz_app,
	fuz_template: logo_fuz_template,
	fuz_css: logo_fuz_css,
	fuz_ui: logo_fuz_ui,
	fuz_code: logo_fuz_code,
	mdz: logo_mdz,
	fuz_blog: logo_fuz_blog,
	gro: logo_gro,
	tsv: logo_tsv,
	'tsv-format': logo_tsv,
	'svelte-docinfo': logo_svelte_docinfo,
	fuz_repos: logo_fuz_repos,
	'fuz-stack': logo_docs_fuz_dev,
	corpora: logo_corpora,
	zap: logo_zap,
	pglet: logo_pglet,
	fuz_util: logo_fuz_util,
	fuz_schema: logo_fuz_schema,
	blake3: '#️⃣'
};

/** Pieces named apart from their `project_items` entry. */
const PROJECT_ITEM_NAMES: Readonly<Record<string, string>> = {
	'tsv-format': 'tsv',
	'fuz-stack': 'docs.fuz.dev'
};

/** The color classes of pieces that `project_items` doesn't list. */
const STACK_COLOR_CLASSES: Readonly<Record<string, string>> = {
	zervo: 'color_g_60',
	fuz_forge: 'color_c_60',
	corpora: 'color_f_60'
};

const project_color_classes: ReadonlyMap<string, string> = new Map(
	project_items.map((item) => [item.name, item.color_class])
);

/**
 * A piece's color class, for its name's text, or `undefined` for a piece
 * with none.
 */
export const to_stack_color_class = (name: string): string | undefined =>
	STACK_COLOR_CLASSES[name] ?? project_color_classes.get(PROJECT_ITEM_NAMES[name] ?? name);
