<script lang="ts">
	import { onDestroy, untrack, type Snippet } from 'svelte';

	const {
		to,
		onmove,
		children
	}: {
		/**
		 * The element to move the content into. Until there is one, the content stays where
		 * it's rendered, hidden. It moves again when this changes, and a later `null` or
		 * `undefined` leaves it where it is.
		 */
		to?: HTMLElement | undefined | null;
		/** Called after each move. */
		onmove?: (el: HTMLElement, to: HTMLElement) => void;
		children: Snippet;
	} = $props();

	let el: HTMLElement | undefined | null = $state.raw();

	$effect(() => {
		if (el && to) {
			move(el, to);
		}
	});

	let moved = $state.raw(false);

	const move = (el: HTMLElement, to: HTMLElement): void => {
		moved = true;
		to.appendChild(el);
		// untracked, since this runs in the effect, which would move the content again
		untrack(() => onmove?.(el, to));
	};

	onDestroy(() => {
		el?.parentNode?.removeChild(el);
	});
</script>

<div class="teleport" bind:this={el} hidden={!moved}>
	{@render children()}
</div>

<style>
	.teleport {
		display: contents;
	}
</style>
