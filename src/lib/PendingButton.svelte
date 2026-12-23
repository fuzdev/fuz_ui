<!--
@component

A button that shows an animation over its content while `pending`, keeping
its size.

While `pending` the button is `aria-disabled`, not natively `disabled`, so
it keeps focus, which native `disabled` drops to `<body>`. It swallows
clicks, so `onclick` doesn't run and a form doesn't submit, from Enter
either. Its hidden content stays its accessible name, and the animation is
`aria-hidden`. `disabled` passes through for a button that can't act at all.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { SvelteHTMLElements } from 'svelte/elements';
	import type { Attachment } from 'svelte/attachments';
	import { on } from 'svelte/events';
	import { swallow } from '@fuzdev/fuz_util/dom.ts';

	import PendingAnimation from './PendingAnimation.svelte';

	const {
		pending,
		running,
		animation,
		children,
		...rest
	}: SvelteHTMLElements['button'] & {
		pending: boolean;
		/**
		 * Whether the default animation moves. Ignored with `animation`.
		 * @default true
		 */
		running?: boolean;
		/** Replaces the default `PendingAnimation`. */
		animation?: Snippet;
		children: Snippet;
	} = $props();

	let el: HTMLButtonElement | undefined = $state.raw();

	const content_id = $props.id();

	// a listener on the button itself, because Svelte delegates `onclick` to
	// the mount root, past any ancestor listening in between; in the capture
	// phase, so it also runs before the button's bubbling listeners, whatever
	// attached first (`Popover.trigger`'s, when `ConfirmButton` passes it in),
	// and swallowing stops them and `onclick`, like `disabled`
	const swallow_while_pending: Attachment<HTMLButtonElement> = (node) =>
		on(
			node,
			'click',
			(e) => {
				if (pending) swallow(e);
			},
			{ capture: true }
		);

	export const focus = (options?: FocusOptions): void => el?.focus(options);
</script>

<button
	bind:this={el}
	type="button"
	{...rest}
	class={['pending-button', rest.class, { pending }]}
	aria-disabled={pending || rest['aria-disabled']}
	aria-labelledby={rest['aria-labelledby'] ??
		(pending && !rest['aria-label'] ? content_id : undefined)}
	{@attach swallow_while_pending}
>
	<!-- hidden while pending, which would drop it from the accessible name,
		except that accname keeps hidden content `aria-labelledby` points at -->
	<span class="content" id={content_id}>
		{@render children()}
	</span>
	{#if pending}
		<span class="animation" aria-hidden="true">
			{#if animation}
				{@render animation()}
			{:else}
				<PendingAnimation {running} />
			{/if}
		</span>
	{/if}
</button>

<style>
	button {
		position: relative;
	}
	.content {
		display: contents;
	}
	.pending .content {
		visibility: hidden; /* preserve the size */
	}
	.animation {
		position: absolute;
		inset: 0;
		display: flex;
		justify-content: center;
		align-items: center;
	}
</style>
