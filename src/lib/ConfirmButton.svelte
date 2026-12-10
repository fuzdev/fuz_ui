<script lang="ts">
	/**
	 * Confirmation popover wrapping `PopoverButton`.
	 *
	 * Clicking the trigger opens a popover with a confirm button.
	 * On confirm, calls `onconfirm` and hides the popover (controlled
	 * by `hide_on_confirm`). `position`, `align`, and `disable_outside_click`
	 * default to `Popover`'s: below the trigger, centered.
	 *
	 * Trigger content: pass `label` for a simple string, or a `children`
	 * snippet for custom content (their types exclude each other), or neither
	 * for the `icon`. The trigger is a `PendingButton`, so while
	 * `pending` it shows the animation over its content, keeps its size and
	 * focus, and is `aria-disabled`, swallowing clicks so the popover doesn't
	 * open, and an open popover closes. Other props go to the trigger, except
	 * with `button`, a custom trigger, which takes its own. There's no
	 * `onclick`: the trigger's click toggles the popover and goes no further.
	 *
	 * @example
	 * ```svelte
	 * <ConfirmButton
	 * 	onconfirm={() => delete_item(item.id)}
	 * 	title="delete item"
	 * 	label="delete"
	 * 	pending={state.remove.loading(item.id)}
	 * />
	 * ```
	 *
	 * @example
	 * ```svelte
	 * <!-- custom trigger content via the children snippet -->
	 * <ConfirmButton
	 * 	onconfirm={() => grant(item.id, role)}
	 * 	title="offer {role}"
	 * 	pending={state.grant.loading(key)}
	 * >
	 * 	{#snippet children(_popover, _confirm)}+ {role}{/snippet}
	 * </ConfirmButton>
	 * ```
	 *
	 * @example
	 * ```svelte
	 * <!-- custom confirm button content -->
	 * <ConfirmButton onconfirm={handle_revoke} class="icon_button plain" title="revoke">
	 * 	revoke
	 * 	{#snippet popover_button_content()}revoke{/snippet}
	 * </ConfirmButton>
	 * ```
	 *
	 * @module
	 */

	import type { SvelteHTMLElements } from 'svelte/elements';
	import type { ComponentProps, Snippet } from 'svelte';
	import type { OmitStrict } from '@fuzdev/fuz_util/types.ts';

	import { icon_remove } from './icons.ts';
	import Svg from './Svg.svelte';
	import type { SvgData } from './svg.ts';
	import Icon from './Icon.svelte';
	import PendingButton from './PendingButton.svelte';
	import PopoverButton from './PopoverButton.svelte';
	import { fuz_ui_texts_context } from './fuz_ui_texts.ts';
	import type { Popover } from './popover.svelte.ts';

	type ConfirmSnippet = Snippet<[popover: Popover, confirm: () => void]>;

	/** The trigger's content: `children` or `label`, or neither for the icon. */
	type ConfirmButtonTriggerContent =
		| {
				/** The trigger's content; unlike on `PopoverButton` it has a `confirm` arg */
				children?: ConfirmSnippet | undefined;
				/** Simple string content for the trigger, in place of `children` */
				label?: never;
		  }
		| {
				/** The trigger's content; unlike on `PopoverButton` it has a `confirm` arg */
				children?: never;
				/** Simple string content for the trigger, in place of `children` */
				label?: string | undefined;
		  };

	/** The popover's content: your own, or the default confirm button. */
	type ConfirmButtonPopoverContent =
		| {
				/** The whole popover's content, in place of the confirm button; unlike on `PopoverButton` it's optional and has a `confirm` arg */
				popover_content?: ConfirmSnippet | undefined;
				/** Attributes for the default confirm button; `class` adds to its own */
				popover_button_attrs?: never;
				/** Content for the default confirm button, in place of `icon` */
				popover_button_content?: never;
		  }
		| {
				/** The whole popover's content, in place of the confirm button; unlike on `PopoverButton` it's optional and has a `confirm` arg */
				popover_content?: never;
				/** Attributes for the default confirm button; `class` adds to its own */
				popover_button_attrs?: SvelteHTMLElements['button'] | undefined;
				/** Content for the default confirm button, in place of `icon` */
				popover_button_content?: ConfirmSnippet | undefined;
		  };

	const {
		onconfirm,
		popover_button_attrs,
		hide_on_confirm = true,
		popover,
		position,
		align,
		disable_outside_click,
		popover_class,
		popover_attrs,
		popover_container_attrs,
		popover_content: popover_content_prop,
		popover_button_content,
		button: button_prop,
		children,
		label,
		icon = icon_remove,
		pending = false,
		...rest
	}: OmitStrict<SvelteHTMLElements['button'], 'children' | 'onclick' | 'popover'> &
		Pick<
			ComponentProps<typeof PopoverButton>,
			| 'popover'
			| 'position'
			| 'align'
			| 'disable_outside_click'
			| 'popover_class'
			| 'popover_attrs'
			| 'popover_container_attrs'
		> &
		ConfirmButtonTriggerContent &
		ConfirmButtonPopoverContent & {
			onconfirm: (popover: Popover) => void;
			hide_on_confirm?: boolean | undefined;
			/** A custom trigger, which attaches `popover.trigger()` itself; `pending` shows no animation on it, but still blocks opening */
			button?: Snippet<[popover: Popover]> | undefined;
			/**
			 * The icon of the confirm button, and of the trigger without `label`
			 * or `children`, like `icon_checkmark` for an approval.
			 * @default icon_remove
			 */
			icon?: SvgData | undefined;
			/**
			 * When `true`, an animation covers the trigger's content, which keeps
			 * its size, the trigger is `aria-disabled` and won't open the popover
			 * (see `PendingButton`), and an open popover closes, so its confirm
			 * can't run again until the action settles.
			 */
			pending?: boolean | undefined;
		} = $props();

	const get_texts = fuz_ui_texts_context.get();
	const texts = $derived(get_texts());

	const confirm = (popover: Popover): void => {
		if (hide_on_confirm) popover.hide();
		onconfirm(popover);
	};
</script>

<PopoverButton
	{popover}
	{position}
	{align}
	{disable_outside_click}
	{popover_class}
	{popover_attrs}
	{popover_container_attrs}
	disabled={rest.disabled || pending}
	button={button_prop ?? button_default}
>
	{#snippet popover_content(popover)}
		{#if popover_content_prop}
			{@render popover_content_prop(popover, () => confirm(popover))}
		{:else}
			<button
				type="button"
				onclick={() => confirm(popover)}
				title={rest.title ? texts.confirm_action({ title: rest.title }) : texts.confirm()}
				{...popover_button_attrs}
				class={[
					'palette_c background-color:var(--paper_100)',
					{ icon_button: !popover_button_content },
					popover_button_attrs?.class
				]}
			>
				{#if popover_button_content}
					{@render popover_button_content(popover, () => confirm(popover))}
				{:else}
					<!-- decorative: the `title` names the button -->
					<Svg data={icon} aria-hidden="true" />
				{/if}
			</button>
		{/if}
	{/snippet}
</PopoverButton>

{#snippet button_default(popover: Popover)}
	<PendingButton {pending} {...rest} {@attach popover.trigger()}>
		{#if children}
			{@render children(popover, () => confirm(popover))}
		{:else if label !== undefined}
			{label}
		{:else}
			<!-- a `title` names the button and is its tooltip; without one the icon names it -->
			<Icon data={icon} label={rest.title ? undefined : (icon.label ?? undefined)} />
		{/if}
	</PendingButton>
{/snippet}
