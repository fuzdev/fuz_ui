<script lang="ts">
	/**
	 * Confirmation popover wrapping `PopoverButton`.
	 *
	 * Clicking the trigger opens a popover with a confirm button.
	 * On confirm, calls `onconfirm` and hides the popover (controlled
	 * by `hide_on_confirm`). `position` and `align` default to `Popover`'s:
	 * below the trigger, centered.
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
	 * `title` says what's being confirmed, and shows as a tooltip (see
	 * `tooltip`), not the browser's: on the trigger, where it's the name of
	 * an icon-only trigger and a description of one with a `label` or
	 * `children`, whose content names it; and on the confirm button, as
	 * "confirm" and the title. The trigger's hides while the popover is open,
	 * and a `title` that only repeats the `label`, in any case, gives it none.
	 * `tooltip_position` is the side the trigger's opens on: in a vertical
	 * menu, one to the side leaves the rows around it uncovered.
	 * An `aria-label` of your own names the trigger in place of the title.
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
	import type { CardinalPosition } from './position_helpers.ts';
	import { tooltip } from './tooltip_state.svelte.ts';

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
		popover_attrs,
		popover_content: popover_content_prop,
		popover_button_content,
		button: button_prop,
		children,
		label,
		icon = icon_remove,
		pending = false,
		title,
		tooltip_position,
		...rest
	}: OmitStrict<SvelteHTMLElements['button'], 'children' | 'onclick' | 'popover' | 'title'> &
		Pick<ComponentProps<typeof PopoverButton>, 'popover' | 'position' | 'align' | 'popover_attrs'> &
		ConfirmButtonTriggerContent &
		ConfirmButtonPopoverContent & {
			onconfirm: (popover: Popover) => void;
			hide_on_confirm?: boolean | undefined;
			/**
			 * What's being confirmed, like "delete item": the trigger's tooltip,
			 * and its name when it's icon-only, and the confirm button's with
			 * "confirm" before it. Not the HTML attribute.
			 */
			title?: string | undefined;
			/**
			 * The side of the trigger its tooltip opens on, where `position` is the
			 * popover's.
			 * @default 'top'
			 */
			tooltip_position?: CardinalPosition | undefined;
			/** A custom trigger, which attaches `popover.trigger` itself; `pending` shows no animation on it, but still blocks opening */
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

	const confirm_title = $derived(title ? texts.confirm_action({ title }) : texts.confirm());

	// a tooltip of the text already on the trigger tells no one anything
	const title_repeats_label = $derived(title?.trim().toLowerCase() === label?.trim().toLowerCase());

	const confirm = (popover: Popover): void => {
		if (hide_on_confirm) popover.hide();
		onconfirm(popover);
	};
</script>

<PopoverButton
	{popover}
	{position}
	{align}
	{popover_attrs}
	disabled={rest.disabled || pending}
	button={button_prop ?? button_default}
>
	{#snippet popover_content(popover)}
		{#if popover_content_prop}
			{@render popover_content_prop(popover, () => confirm(popover))}
		{:else}
			{@const confirm_tooltip = tooltip(confirm_title, { label: !popover_button_content })}
			<button
				type="button"
				onclick={() => confirm(popover)}
				{...confirm_tooltip}
				{...popover_button_attrs}
				aria-label={popover_button_attrs?.['aria-label'] ?? confirm_tooltip['aria-label']}
				class={[
					'palette_c background-color:var(--paper_100)',
					{ icon_button: !popover_button_content },
					popover_button_attrs?.class
				]}
			>
				{#if popover_button_content}
					{@render popover_button_content(popover, () => confirm(popover))}
				{:else}
					<!-- decorative: the tooltip names the button -->
					<Svg data={icon} aria-hidden="true" />
				{/if}
			</button>
		{/if}
	{/snippet}
</PopoverButton>

{#snippet button_default(popover: Popover)}
	<!-- `aria-label` comes again after the props, which can hold it undefined -->
	<!-- the content names a trigger with any; the tooltip is out of the way of an open popover -->
	{@const trigger_tooltip =
		title && !title_repeats_label
			? tooltip(title, {
					label: !children && label === undefined,
					position: tooltip_position,
					get disabled() {
						return popover.visible;
					}
				})
			: undefined}
	<PendingButton
		{pending}
		{...trigger_tooltip}
		{...rest}
		aria-label={rest['aria-label'] ?? trigger_tooltip?.['aria-label']}
		{@attach popover.trigger}
	>
		{#if children}
			{@render children(popover, () => confirm(popover))}
		{:else if label !== undefined}
			{label}
		{:else}
			<!-- a `title` names the button, through its tooltip; without one the icon names it -->
			<Icon data={icon} label={title ? undefined : (icon.label ?? undefined)} />
		{/if}
	</PendingButton>
{/snippet}
