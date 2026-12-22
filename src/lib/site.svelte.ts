import type { Url } from '@fuzdev/fuz_util/url.ts';
import type { PkgJson } from '@fuzdev/fuz_util/pkg_json.ts';

import { create_context } from './context_helpers.ts';
import { repo_url_parse } from '@fuzdev/fuz_util/package_helpers.ts';
import type { SvgData } from './svg.ts';

export interface SiteStateOptions {
	/** The site's icon, e.g. a logo from `logos.ts`. */
	icon?: SvgData | null;
	/**
	 * Text that stands for the site, typically an emoji. Falls back to `pkg_json.glyph` when
	 * nullish.
	 */
	glyph?: string | null;
	/**
	 * The source repository, which `Docs` links in its footer. Falls back to the url parsed
	 * from `pkg_json.repository` when nullish.
	 */
	repo_url?: Url | null;
	/** Typically the default export of `virtual:pkg.json`, which `vite_plugin_pkg_json` serves. */
	pkg_json?: PkgJson | null;
}

/**
 * The site's identity for app chrome: its icon, glyph, and repo url. The module and
 * declaration metadata that only docs pages need is in `library_context`.
 */
export class SiteState {
	icon: SvgData | null = $state.raw(null);
	glyph: string | null = $state.raw(null);
	repo_url: Url | null = $state.raw(null);

	constructor(options: SiteStateOptions = {}) {
		this.icon = options.icon ?? null;
		this.glyph = options.glyph ?? options.pkg_json?.glyph ?? null;
		this.repo_url =
			options.repo_url ?? (options.pkg_json ? repo_url_parse(options.pkg_json.repository) : null);
	}
}

/**
 * The site's `SiteState`, set in the root layout. `Docs` throws without it, and `Breadcrumb`
 * shows its icon or glyph.
 */
export const site_context = create_context<SiteState>();
