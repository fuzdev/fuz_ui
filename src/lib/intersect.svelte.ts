import { untrack } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import { deep_equal } from '@fuzdev/fuz_util/deep_equal.ts';

export interface IntersectParams {
	/**
	 * Called when observing starts, with whether the element is in view, and then when it
	 * enters or leaves, until the observer disconnects. With a list of thresholds in
	 * `options`, each one crossed is a call too. When the browser delivers several changes
	 * together, only the last is a call.
	 */
	onintersect?: OnIntersect;
	/**
	 * Called when the observer disconnects: by `disconnect`, by `count`, for new `options`,
	 * when `get_params` turns nullish, or as the attachment is destroyed.
	 */
	ondisconnect?: OnDisconnect;
	/**
	 * How many times the element enters and leaves before the observer disconnects. `1` is
	 * similar to `once` for an event, `0` disables the attachment, and `undefined` or a
	 * negative number never disconnects. Every report with the element in view counts, so a
	 * list of thresholds gets there sooner. Once it's reached, or after a `disconnect`,
	 * observing starts over only for a new `count` or new `options`, or when it's enabled again
	 * after being disabled.
	 */
	count?: number;
	/**
	 * The options for the `IntersectionObserver`, whose `root` replaces the viewport:
	 * https://developer.mozilla.org/en-US/docs/Web/API/IntersectionObserver/IntersectionObserver#options
	 */
	options?: IntersectionObserverInit;
}

export type IntersectParamsOrCallback = OnIntersect | IntersectParams;

/**
 * Creates an attachment that observes when its element enters and leaves the viewport.
 *
 * `get_params` is read in an effect, so state in it is followed. New callbacks and a new
 * `count` keep the observer and what it has counted. New `options`, compared by deep
 * equality with `root` by identity, replace the observer and start the count over.
 *
 * @param get_params - returns a callback for `onintersect` alone, a params object, or
 * nullish to disable
 */
export const intersect =
	(
		get_params: () => IntersectParamsOrCallback | null | undefined
	): Attachment<HTMLElement | SVGElement> =>
	(el) => {
		// State that persists across callback changes
		let intersecting = false;
		let intersections = 0;
		let observer: IntersectionObserver | null = null;
		let current_options: IntersectionObserverInit | undefined = undefined;
		// whether `count` or the caller's `disconnect` ended it, which a mere rerun keeps
		let ended = false;

		// Current callbacks - updated reactively without recreating observer
		let current_onintersect: OnIntersect | undefined;
		let current_ondisconnect: OnDisconnect | undefined;
		let current_count: number | undefined;

		const disconnect = (): void => {
			if (!observer) return;
			const observer_to_disconnect = observer;
			observer.disconnect();
			// untracked, since this can run in the effect below
			untrack(() =>
				current_ondisconnect?.({
					intersecting,
					intersections,
					el,
					observer: observer_to_disconnect
				})
			);
			observer = null;
		};

		const end = (): void => {
			if (!observer) return;
			ended = true;
			disconnect();
		};

		$effect(() => {
			const params = get_params();

			if (params == null) {
				// Params disabled, disconnect if active, with the last params' `ondisconnect`
				disconnect();
				current_onintersect = undefined;
				current_ondisconnect = undefined;
				current_count = undefined;
				ended = false;
				return;
			}

			// Parse params and update current callbacks
			const previous_count = current_count;
			let options: IntersectionObserverInit | undefined;
			if (typeof params === 'function') {
				current_onintersect = params;
				current_ondisconnect = undefined;
				current_count = undefined;
				options = undefined;
			} else {
				current_onintersect = params.onintersect;
				current_ondisconnect = params.ondisconnect;
				current_count = params.count;
				options = params.options;
			}

			// Check if count is 0 (disabled)
			if (current_count === 0) {
				if (observer) {
					disconnect();
				}
				return;
			}

			// Check if options changed (requires observer recreation)
			const options_changed =
				// two elements of a class can be deeply equal, so `root` is compared by identity
				current_options?.root !== options?.root || !deep_equal(current_options, options);

			if (options_changed || current_count !== previous_count) ended = false;
			if (ended) return;

			if (options_changed || !observer) {
				// Disconnect old observer if exists
				if (observer) {
					disconnect();
				}

				// Reset state on observer recreation
				intersecting = false;
				intersections = 0;
				current_options = options;

				// Create new observer
				observer = new IntersectionObserver((entries) => {
					intersecting = entries.at(-1)!.isIntersecting; // the newest
					if (current_onintersect && observer) {
						current_onintersect({
							intersecting,
							intersections,
							el,
							observer,
							disconnect: end
						});
					}
					if (intersecting) {
						intersections++;
					} else {
						if (current_count && current_count > 0 && intersections >= current_count) {
							end();
						}
					}
				}, options);
				observer.observe(el);
			}
			// If only callbacks changed, observer stays alive and uses new callbacks from closure
		});

		return disconnect;
	};

// TODO how to forward generic `el` type?
export type OnIntersect = (state: IntersectState) => void;

/** What `onintersect` gets. */
export interface IntersectState {
	intersecting: boolean;
	/** How many earlier reports had the element in view, so `0` when it first enters. */
	intersections: number;
	el: HTMLElement | SVGElement;
	observer: IntersectionObserver;
	disconnect: () => void;
}

// TODO how to forward generic `el` type?
export type OnDisconnect = (state: DisconnectState) => void;

export interface DisconnectState {
	intersecting: boolean;
	/**
	 * How many reports had the element in view. A `disconnect` called in `onintersect` leaves
	 * out the current one.
	 */
	intersections: number;
	el: HTMLElement | SVGElement;
	observer: IntersectionObserver;
}
