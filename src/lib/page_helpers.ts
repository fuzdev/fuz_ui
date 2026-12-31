/**
 * Helpers for relating links to the current page.
 *
 * @module
 */

/** A pathname without its trailing slash, except the root's. */
const strip_trailing_slash = (pathname: string): string =>
	pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;

/** The fragment of `url`, decoded as an element's `id` is, or as it is when it can't be decoded. */
export const to_url_fragment = (url: Pick<URL, 'hash'>): string => {
	const encoded = url.hash.slice(1);
	try {
		return decodeURIComponent(encoded);
	} catch {
		return encoded; // a stray `%`
	}
};

/**
 * Whether `href` leads to the page at `url`: the same origin and pathname, with a
 * trailing slash, the query, and the hash ignored. A relative `href` resolves
 * against `url`, as a browser resolves it.
 *
 * @param url - the current page's url, e.g. SvelteKit's readonly `page.url`
 * @returns `false` for an `href` that isn't a valid url
 */
export const href_is_current_page = (
	href: string,
	url: Pick<URL, 'href' | 'origin' | 'pathname'>
): boolean => {
	if (!URL.canParse(href, url.href)) return false;
	const target = new URL(href, url.href);
	return (
		target.origin === url.origin &&
		strip_trailing_slash(target.pathname) === strip_trailing_slash(url.pathname)
	);
};

/**
 * Whether `href` leads to the page at `url` or to a page above it, by
 * pathname segments: `/docs` contains `/docs` and `/docs/api`, not
 * `/docsite`. Resolved and compared as `href_is_current_page` does.
 *
 * @param url - the current page's url, e.g. SvelteKit's readonly `page.url`
 * @returns `false` for an `href` that isn't a valid url
 */
export const href_contains_current_page = (
	href: string,
	url: Pick<URL, 'href' | 'origin' | 'pathname'>
): boolean => {
	if (!URL.canParse(href, url.href)) return false;
	const target = new URL(href, url.href);
	if (target.origin !== url.origin) return false;
	const base = strip_trailing_slash(target.pathname);
	const current = strip_trailing_slash(url.pathname);
	return current === base || current.startsWith(base === '/' ? '/' : base + '/');
};
