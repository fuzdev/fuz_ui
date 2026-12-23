import type { CspDirectiveSourcesMap } from './csp.ts';

/**
 * Sources that let the `*.fuz.dev` sites work together: each can load the others'
 * assets, call their APIs, and frame them or be framed by them.
 *
 * Pass it to `create_csp_directives({extend: [csp_directives_of_fuzdev]})`. It's for
 * sites in the ecosystem. Another app usually wants a narrower list of its own.
 *
 * It grants no script, style, or worker sources, even between these sites. A page that needs
 * one adds it at its call site, in `script-src-elem`, `style-src-elem`, or `worker-src`.
 */
export const csp_directives_of_fuzdev: CspDirectiveSourcesMap = {
	'img-src': ['https://*.fuz.dev/'],
	'media-src': ['https://*.fuz.dev/'],
	'font-src': ['https://*.fuz.dev/'],
	'connect-src': ['https://*.fuz.dev/'],
	'frame-src': ['https://*.fuz.dev/'],
	'frame-ancestors': ['https://*.fuz.dev/']
	// No `child-src`: it defaults to `['none']`, which `extend` can't append to, so naming it
	// here would make `create_csp_directives({extend: [csp_directives_of_fuzdev]})` throw.
	// `frame-src` is set above, and for a frame a browser reads `child-src` only when that's absent.
};
