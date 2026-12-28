<!--
@component

A button that asks for confirmation before it acts. It opens a popover with a confirm button,
which calls `onconfirm`.

The trigger's content is its `label` or its `children`, and with neither, the `icon`. Other props
go to the trigger, except when `button` replaces it. There's no `onclick`, because the trigger's
click toggles the popover and goes no further.

@example
```svelte
<ConfirmButton
	onconfirm={() => delete_item(item.id)}
	title="delete item"
	label="delete"
	pending={state.remove.loading(item.id)}
/>
```

@example
```svelte
<ConfirmButton
	onconfirm={() => grant(item.id, role)}
	title="offer {role}"
	label="+ {role}"
	pending={state.grant.loading(key)}
/>
```

@example
```svelte
<ConfirmButton onconfirm={handle_revoke} class="icon_button plain" title="revoke">
	revoke
	{#snippet popover_button_content()}revoke{/snippet}
</ConfirmButton>
```
-->
<script lang="ts">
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
	import { tooltip } from './tooltip_state.svelte.ts';

	type ConfirmSnippet = Snippet<[popover: Popover, confirm: () => void]>;

	/** The trigger's content: `children` or `label`, or neither for the icon. */
	type ConfirmButtonTriggerContent =
		| {
				/** The trigger's content. Unlike `PopoverButton`'s, it's also given `confirm`. */
				children?: ConfirmSnippet | undefined;
				/** The trigger's text, in place of `children`. */
				label?: never;
		  }
		| {
				/** The trigger's content. Unlike `PopoverButton`'s, it's also given `confirm`. */
				children?: never;
				/** The trigger's text, in place of `children`. */
				label?: string | undefined;
		  };

	/** The popover's content: your own, or the default confirm button. */
	type ConfirmButtonPopoverContent =
		| {
				/**
				 * The whole popover's content, in place of the confirm button. Unlike
				 * `PopoverButton`'s, it's optional and also given `confirm`.
				 */
				popover_content?: ConfirmSnippet | undefined;
				/** Attributes for the default confirm button. A `class` adds to its own. */
				popover_button_attrs?: never;
				/** The content of the default confirm button, in place of `icon`. */
				popover_button_content?: never;
		  }
		| {
				/**
				 * The whole popover's content, in place of the confirm button. Unlike
				 * `PopoverButton`'s, it's optional and also given `confirm`.
				 */
				popover_content?: never;
				/**
				 * Attributes for the default confirm button. A `class` adds to its own. `onconfirm`
				 * takes the place of an `onclick`.
				 */
				popover_button_attrs?: OmitStrict<SvelteHTMLElements['button'], 'onclick'> | undefined;
				/** The content of the default confirm button, in place of `icon`. */
				popover_button_content?: ConfirmSnippet | undefined;
		  };

	const {
		onconfirm,
		popover_button_attrs,
		hide_on_confirm = true,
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
		...rest
	}: OmitStrict<SvelteHTMLElements['button'], 'children' | 'onclick' | 'popover' | 'title'> &
		Pick<ComponentProps<typeof PopoverButton>, 'position' | 'align' | 'popover_attrs'> &
		ConfirmButtonTriggerContent &
		ConfirmButtonPopoverContent & {
			onconfirm: (popover: Popover) => void;
			/**
			 * Whether confirming hides the popover, before `onconfirm` is called.
			 * @default true
			 */
			hide_on_confirm?: boolean | undefined;
			/**
			 * What's being confirmed, like "delete item", shown as a tooltip and not the
			 * browser's `title`. It names an icon-only trigger, unless there's an `aria-label`,
			 * and describes one with a `label` or `children`. An icon-only trigger with neither a
			 * `title` nor an `aria-label` is named by the `confirm` text.
			 *
			 * The default confirm button says "confirm" and the `title`, or the `label` when
			 * there's no `title`. A `label` that says it all needs no `title`.
			 */
			title?: string | undefined;
			/**
			 * A custom trigger, which attaches `popover.trigger` itself. `pending` shows no
			 * animation on it, but still blocks opening.
			 */
			button?: Snippet<[popover: Popover]> | undefined;
			/**
			 * The icon of the confirm button, and of the trigger without `label`
			 * or `children`, like `icon_checkmark` for an approval.
			 * @default icon_remove
			 */
			icon?: SvgData | undefined;
			/**
			 * Whether the action is running. The trigger is a `PendingButton` and shows it, and the
			 * popover can't open. An open popover closes, so its confirm can't run again until the
			 * action settles.
			 */
			pending?: boolean | undefined;
		} = $props();

	const get_texts = fuz_ui_texts_context.get();
	const texts = $derived(get_texts());

	const confirmed_text = $derived(title || label);
	const confirm_title = $derived(
		confirmed_text ? texts.confirm_action({ title: confirmed_text }) : texts.confirm()
	);

	const icon_only = $derived(!children && label === undefined);

	const confirm = (popover: Popover): void => {
		if (hide_on_confirm) popover.hide();
		onconfirm(popover);
	};
</script>

<PopoverButton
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
			{const confirm_tooltip = $derived.by(() =>
				tooltip(confirm_title, { label: !popover_button_content })
			)}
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
	<!-- a trigger with content is named by it, not by the tooltip, which stays hidden while the
		popover is open -->
	<!-- `aria-label` is set again after `rest`, which can hold it undefined -->
	{const trigger_tooltip = $derived.by(() =>
		title
			? tooltip(title, {
					label: icon_only,
					get disabled() {
						return popover.visible;
					}
				})
			: undefined
	)}
	<PendingButton
		{pending}
		{...trigger_tooltip}
		{...rest}
		aria-label={rest['aria-label'] ??
			trigger_tooltip?.['aria-label'] ??
			(icon_only ? texts.confirm() : undefined)}
		{@attach popover.trigger}
	>
		{#if children}
			{@render children(popover, () => confirm(popover))}
		{:else if label !== undefined}
			{label}
		{:else}
			<!-- decorative: the `aria-label` names the button -->
			<Icon data={icon} />
		{/if}
	</PendingButton>
{/snippet}
