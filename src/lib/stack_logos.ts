/**
 * Icons and name colors for the pieces of the Fuz stack page (https://www.fuz.dev/stack), keyed by
 * the page's names.
 *
 * @module
 */

import type { SvgData } from './svg.ts';
import { project_items, type ProjectItem } from './projects.ts';
import { logo_corpora, logo_fuz_forge, logo_zervo } from './logos.ts';

/** Pieces named apart from their `project_items` entry. */
const PROJECT_ITEM_NAMES: Readonly<Record<string, string>> = {
	'tsv-format': 'tsv',
	'fuz-stack': 'docs.fuz.dev'
};

const project_items_by_name: ReadonlyMap<string, ProjectItem> = new Map(
	project_items.map((item) => [item.name, item])
);

/** Each piece's icon: svg data, or a glyph. A project's is its logo in `project_items`. */
export const stack_icons: Readonly<Record<string, SvgData | string>> = {
	...Object.fromEntries(project_items.map((item) => [item.name, item.logo])),
	...Object.fromEntries(
		Object.entries(PROJECT_ITEM_NAMES).map(([piece, name]) => [
			piece,
			project_items_by_name.get(name)!.logo
		])
	),
	zervo: logo_zervo,
	fuz_forge: logo_fuz_forge,
	corpora: logo_corpora,
	blake3: '#️⃣'
};

/** Color classes for pieces that `project_items` doesn't list. */
const STACK_COLOR_CLASSES: Readonly<Record<string, string>> = {
	zervo: 'color_g_60',
	fuz_forge: 'color_c_60',
	corpora: 'color_f_60'
};

/** A piece's color class, for its name's text, or `undefined` for a piece with none. */
export const to_stack_color_class = (name: string): string | undefined =>
	STACK_COLOR_CLASSES[name] ??
	project_items_by_name.get(PROJECT_ITEM_NAMES[name] ?? name)?.color_class;
