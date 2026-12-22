/**
 * Sends the sound of an `AudioContext`, or of a media element, to a chosen output device. What
 * the browser offers is feature-detected (see `AudioOutputRoute`).
 *
 * @module
 */

import { noop } from '@fuzdev/fuz_util/function.ts';

import { MEDIA_PLAY_REFUSED_ERROR_NAME } from './media_errors.ts';

/**
 * How a context's sound reaches its output device:
 *
 * - `context`: the context plays on the device itself, through `AudioContext.setSinkId`.
 * - `element`: the context can't, so an `<audio>` element plays its sound on the device, through
 *   `HTMLMediaElement.setSinkId`.
 * - `default`: the context plays on the system's default output.
 */
export type AudioOutputRoute = 'default' | 'context' | 'element';

/** A context routed to an output device. */
export interface AudioOutput {
	/** The node to connect sound to. */
	node: AudioNode;
	route: AudioOutputRoute;
	/** Stops the route's element, if it has one. The context stays open. */
	close: () => void;
}

/** The browser `create_audio_output` runs in. */
export interface AudioOutputDeps {
	/** `new Audio()`, for the `element` route, or `null` to rule that route out. */
	create_audio_element: (() => HTMLAudioElement) | null;
}

/** `AudioOutputDeps` over the real browser; no element route without `Audio`. */
export const create_audio_output_deps = (): AudioOutputDeps => ({
	create_audio_element: typeof Audio === 'undefined' ? null : () => new Audio()
});

interface SinkCapable {
	setSinkId: (sink_id: string) => Promise<void>;
}

/**
 * Whether `value` takes an output device (`setSinkId`), read off the value,
 * so it works for any context or element.
 */
export const supports_sink_id = (value: object): value is SinkCapable => 'setSinkId' in value;

/**
 * Whether this browser can send sound to a chosen output device by either
 * route. `false` during SSR.
 */
export const can_choose_audio_output = (): boolean =>
	(typeof AudioContext !== 'undefined' && 'setSinkId' in AudioContext.prototype) ||
	(typeof HTMLMediaElement !== 'undefined' && 'setSinkId' in HTMLMediaElement.prototype);

/**
 * Routes the sound of `context` to an output device. Connect it to the `node` this returns.
 *
 * An empty `sink_id` sets a context on the `context` route back to the default. After the
 * `element` route, also `close` the old output.
 *
 * @param sink_id - an `audiooutput` device id, or the empty string for the default
 * @throws DOMException when the browser refuses the device, or
 *   `NotSupportedError` when no route can reach a non-default device
 * @throws Error named `MEDIA_PLAY_REFUSED_ERROR_NAME` when the element
 *   route's `play()` is refused as autoplay, with the browser's error as its
 *   `cause`; call it from a page the person has interacted with
 */
export const create_audio_output = async (
	context: AudioContext,
	sink_id: string,
	deps: AudioOutputDeps = create_audio_output_deps()
): Promise<AudioOutput> => {
	// widened, so a lib that already types `setSinkId` doesn't narrow `context` away below
	const sinkable: object = context;
	if (supports_sink_id(sinkable)) {
		await sinkable.setSinkId(sink_id);
		return { node: context.destination, route: sink_id ? 'context' : 'default', close: noop };
	}
	if (!sink_id) return { node: context.destination, route: 'default', close: noop };
	const audio = deps.create_audio_element?.();
	if (!audio || !supports_sink_id(audio)) {
		throw new DOMException('this browser cannot choose an output device', 'NotSupportedError');
	}
	const destination = context.createMediaStreamDestination();
	const close = (): void => {
		audio.pause();
		audio.srcObject = null;
	};
	try {
		audio.srcObject = destination.stream;
		await audio.setSinkId(sink_id);
	} catch (error) {
		close();
		throw error;
	}
	try {
		await audio.play();
	} catch (error) {
		close();
		// past the `await` above, `NotAllowedError` is the autoplay policy, not a refused device
		if ((error as { name?: unknown } | null)?.name !== 'NotAllowedError') throw error;
		throw Object.assign(
			new Error('the browser refused to start the output device’s playback', {
				cause: error
			}),
			{ name: MEDIA_PLAY_REFUSED_ERROR_NAME }
		);
	}
	return { node: destination, route: 'element', close };
};

/**
 * Sets a media element's output device, where the browser can; elsewhere it
 * keeps the default.
 *
 * @param sink_id - an `audiooutput` device id, or the empty string for the default
 * @returns whether the browser took the device
 * @throws DOMException when the browser refuses the device
 */
export const set_media_element_sink = async (
	el: HTMLMediaElement,
	sink_id: string
): Promise<boolean> => {
	const sinkable: object = el;
	if (!supports_sink_id(sinkable)) return false;
	await sinkable.setSinkId(sink_id);
	return true;
};
