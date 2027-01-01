import type { SvgData } from './svg.ts';
import {
	logo_fuz,
	logo_fuz_ui,
	logo_fuz_code,
	logo_mdz,
	logo_fuz_blog,
	logo_fuz_repos,
	logo_fuz_template,
	logo_fuz_css,
	logo_fuz_util,
	logo_gro,
	logo_svelte_docinfo,
	logo_fuz_schema,
	logo_fuz_app,
	logo_tsv,
	logo_zzz,
	logo_fuz_forge,
	logo_cord,
	logo_zap,
	logo_pglet,
	logo_docs_fuz_dev
} from './logos.ts';

/** Metadata for a project in the fuz.dev ecosystem, rendered by `ProjectLinks`. */
export interface ProjectItem {
	name: string;
	url: string;
	logo: SvgData;
	description: string;
	glyph: string;
	color_class: string;
	/**
	 * The Fuz stack page's status, for a project not yet ready: `early` is
	 * pre-alpha and under active construction, `experimental` is exploring a
	 * direction. Omitted when ready.
	 */
	status?: ProjectStatus;
}

export type ProjectStatus = 'early' | 'experimental';

// TODO ideally this wouldn't duplicate metadata like descriptions, but adding fuz_repos to this repo is heavy
/**
 * The projects `ProjectLinks` lists, in the order of the Fuz stack page
 * (https://www.fuz.dev/stack). The statuses and most of the descriptions are copied from there.
 */
// prettier-ignore
export const project_items: Array<ProjectItem> = [
	{name: 'cord', url: 'https://cord.fuz.dev/', logo: logo_cord, description: 'self-hosted voice, video, chat, and forums for connection with your people', glyph: '🔌', color_class: 'color_j_60', status: 'early'},
	{name: 'zzz', url: 'https://github.com/fuzdev/zzz', logo: logo_zzz, description: 'software garage for power users and devs', glyph: '💤', color_class: 'color_g_60', status: 'experimental'},
	{name: 'fuz_forge', url: 'https://github.com/fuzdev/fuz_forge', logo: logo_fuz_forge, description: 'personal-scale forge for self-hosting git repos, signed releases, and files', glyph: '🎛️', color_class: 'color_c_60', status: 'early'},
	{name: 'fuz', url: 'https://github.com/fuzdev/fuz', logo: logo_fuz, description: "the fuz CLI, fuzd daemon, and Rust crates beneath the Fuz stack's servers", glyph: '🕸', color_class: 'color_f_60', status: 'early'},
	{name: 'fuz_app', url: 'https://app.fuz.dev/', logo: logo_fuz_app, description: 'fullstack app library: auth, sessions, accounts, database, and middleware for SvelteKit and Hono', glyph: '🗝', color_class: 'color_j_60', status: 'early'},
	{name: 'fuz_template', url: 'https://template.fuz.dev/', logo: logo_fuz_template, description: 'starter template for SvelteKit web apps, Rust native tools, or both', glyph: '❄', color_class: 'color_h_60'},
	{name: 'fuz_css', url: 'https://css.fuz.dev/', logo: logo_fuz_css, description: 'semantic-first CSS framework and design system', glyph: '🪴', color_class: 'color_b_60'},
	{name: 'fuz_ui', url: 'https://ui.fuz.dev/', logo: logo_fuz_ui, description: 'Svelte component library and frontend helpers', glyph: '🧶', color_class: 'color_c_60'},
	{name: 'fuz_code', url: 'https://code.fuz.dev/', logo: logo_fuz_code, description: 'syntax styler for TypeScript, Svelte, Markdown, and more', glyph: '🎨', color_class: 'color_g_60'},
	{name: 'mdz', url: 'https://mdz.fuz.dev/', logo: logo_mdz, description: 'small and strict markdown dialect built for streaming, web authoring, docs, and untrusted content', glyph: '📝', color_class: 'color_d_60'},
	{name: 'fuz_blog', url: 'https://blog.fuz.dev/', logo: logo_fuz_blog, description: 'blog software from scratch with SvelteKit', glyph: '🖊️', color_class: 'color_e_60'},
	{name: 'gro', url: 'https://github.com/fuzdev/gro', logo: logo_gro, description: 'security-first JS runtime and toolchain on V8', glyph: '🌰', color_class: 'color_f_60', status: 'experimental'},
	{name: 'tsv', url: 'https://tsv.fuz.dev/', logo: logo_tsv, description: 'precise language tools for TypeScript, JS, CSS, and Svelte: parser and formatter', glyph: '🪶', color_class: 'color_h_60'},
	{name: 'svelte-docinfo', url: 'https://svelte-docinfo.fuz.dev/', logo: logo_svelte_docinfo, description: 'static analysis for TypeScript and Svelte 5, feeding docs and tools', glyph: '📜', color_class: 'color_i_60'},
	{name: 'fuz_repos', url: 'https://repos.fuz.dev/', logo: logo_fuz_repos, description: 'multi-repo management: publish cascade, dashboard, and the repos tool', glyph: '🪄', color_class: 'color_a_60'},
	{name: 'docs.fuz.dev', url: 'https://docs.fuz.dev/', logo: logo_docs_fuz_dev, description: 'experimental AI-generated docs and skills for Fuz, a zippy stack for human agency', glyph: '🦉', color_class: 'color_i_60'},
	{name: 'zap', url: 'https://zap.fuz.dev/', logo: logo_zap, description: 'convergent machine-state management in Rust: set up and ship to Linux machines from sandboxed TypeScript configs', glyph: '↯', color_class: 'color_h_60', status: 'early'},
	{name: 'pglet', url: 'https://github.com/fuzdev/pglet', logo: logo_pglet, description: "vibecoded embeddable postgres for going places the elephant can't fit, and faster tests", glyph: '🐷', color_class: 'color_g_60', status: 'early'},
	{name: 'fuz_util', url: 'https://util.fuz.dev/', logo: logo_fuz_util, description: 'utility belt for JS: helpers, types, async, and logging', glyph: '🦕', color_class: 'color_f_60'},
	{name: 'fuz_schema', url: 'https://schema.fuz.dev/', logo: logo_fuz_schema, description: 'performance-focused schema library for JS, with a Rust side that validates JSON text', glyph: '🦴', color_class: 'color_f_60'},
];
