<script lang="ts">
	import { tooltip } from '#lib/tooltip_state.svelte.ts';

	const {
		text = 'copy',
		label = false,
		text_fn,
		on = false
	}: { text?: string; label?: boolean; text_fn?: () => string; on?: boolean } = $props();
</script>

<!-- the props spread on an element, as a consumer writes them -->
<button
	type="button"
	class={['spread', { on }]}
	data-on={on}
	{...tooltip(text_fn ?? text, { label, delay: 0 })}
>
	x
</button>
<!-- an attribute of the element's own after the spread wins -->
<button type="button" class="own" {...tooltip(text_fn ?? text, { label: true })} aria-label="mine">
	x
</button>
