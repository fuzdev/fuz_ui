import { ensure_end, strip_start } from '@fuzdev/fuz_util/string.ts';
import { page } from '$app/state';

/**
 * Removes the origin from a URL, turning `https://fuz.dev/docs` into `/docs`.
 *
 * @param origin - defaults to the current page's
 * @returns `url` unchanged when it's of another origin
 */
export const url_to_root_relative = (url: string, origin: string = page.url.origin): string => {
	const origin_with_slash = ensure_end(origin, '/');

	if (url === origin || url === origin_with_slash) {
		return '/';
	}

	const stripped = strip_start(url, origin_with_slash);

	if (stripped === url) {
		return url;
	}

	return '/' + stripped;
};
