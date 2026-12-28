<script lang="ts">
	// Test harness: a `RadioGroup` whose owner keeps only the picks it `accepts`, with a keydown
	// handler around it.
	import type { ComponentProps } from 'svelte';

	import RadioGroup from '#lib/RadioGroup.svelte';

	const {
		options: initial_options = ['a', 'b', 'c'],
		initial = 'a',
		accepts = () => true,
		plain,
		custom = false,
		onkeydown,
		...rest
	}: Omit<
		ComponentProps<typeof RadioGroup<string>>,
		'options' | 'value' | 'label' | 'option_label' | 'children'
	> & {
		options?: Array<string>;
		initial?: string;
		accepts?: (option: string) => boolean;
		/** An object that isn't reactive to bind in place of the owner's pick. */
		plain?: { picked: string };
		/** Whether to render the options with `children`. */
		custom?: boolean;
		onkeydown?: (e: KeyboardEvent) => void;
	} = $props();

	// svelte-ignore state_referenced_locally
	let picked = $state.raw(initial);
	// svelte-ignore state_referenced_locally
	let options = $state.raw(initial_options);

	export const set_options = (value: Array<string>): void => {
		options = value;
	};
</script>

{#snippet icon(option: string, selected: boolean)}
	<b>{option.toUpperCase()}{selected ? '!' : ''}</b>
{/snippet}

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div {onkeydown}>
	<RadioGroup
		{...rest}
		{options}
		bind:value={
			() => plain?.picked ?? picked,
			(option) => {
				if (plain) plain.picked = option;
				else if (accepts(option)) picked = option;
			}
		}
		label="letters"
		option_label={(option) => option}
		children={custom ? icon : undefined}
	/>
</div>
