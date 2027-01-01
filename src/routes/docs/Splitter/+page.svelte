<script lang="ts">
	import { onMount } from 'svelte';
	import Code from '@fuzdev/fuz_code/Code.svelte';

	import TomeContent from '#lib/TomeContent.svelte';
	import TomeSection from '#lib/TomeSection.svelte';
	import TomeSectionHeader from '#lib/TomeSectionHeader.svelte';
	import DeclarationLink from '#lib/DeclarationLink.svelte';
	import Splitter from '#lib/Splitter.svelte';
	import { load_from_storage, save_to_storage } from '#lib/storage.ts';
	import { tome_get_by_slug } from '#lib/tome.ts';

	const TOME_SLUG = 'Splitter';
	const tome = tome_get_by_slug(TOME_SLUG);

	const id = $props.id();

	const LIST_WIDTH_KEY = 'fuz_ui_docs_splitter_list_width';
	const PANE_MIN = 100;

	// `null` is the default, which is the stylesheet's
	let saved_width: number | null = $state.raw(null);
	let preview_width: number | null = $state.raw(null);
	const list_width = $derived(preview_width ?? saved_width);
	// measured, starting from a guess for the server
	let list_width_rendered = $state.raw(200);
	let row_width = $state.raw(600);

	const save_width = (width: number | null): void => {
		saved_width = width;
		save_to_storage(LIST_WIDTH_KEY, width, true);
	};

	onMount(() => {
		saved_width = load_from_storage(LIST_WIDTH_KEY, true, (v) =>
			typeof v === 'number' && Number.isFinite(v) ? v : null
		);
	});

	const LOG_HEIGHT_DEFAULT = 120;
	let log_height = $state.raw(LOG_HEIGHT_DEFAULT);
	let log_preview: number | null = $state.raw(null);
	const log_height_shown = $derived(log_preview ?? log_height);

	const spiders = [
		'cellar',
		'crab',
		'garden orb weaver',
		'huntsman',
		'jumping',
		'lynx',
		'money',
		'trapdoor',
		'wolf',
		'zebra'
	];
</script>

<TomeContent {tome}>
	<section>
		<p>
			A <DeclarationLink name="Splitter" /> goes between two panes and resizes one of them, by a
			drag or the keyboard. Your code stores the size: the splitter reports each new one, and you
			apply it to the pane. It takes no room between the panes, and shows on hover, on focus, and
			during a drag.
		</p>
		<Code lang="ts" content={`import Splitter from '@fuzdev/fuz_ui/Splitter.svelte';`} />
	</section>
	<TomeSection>
		<TomeSectionHeader text="Side by side" />
		<p>
			Put the splitter between the panes in their flex or grid container. <code>pane</code> says
			whether the pane it resizes comes before or after it. This one resizes the list, which keeps
			its width when you reload the page:
		</p>
		<div class="example side-by-side mb_lg" bind:clientWidth={row_width}>
			<div
				id="{id}-list"
				class="list"
				style:width={list_width === null ? null : `${list_width}px`}
				bind:offsetWidth={list_width_rendered}
			>
				<ul>
					{#each spiders as spider (spider)}
						<li>{spider}</li>
					{/each}
				</ul>
			</div>
			<Splitter
				label="resize the list"
				aria-controls="{id}-list"
				pane="before"
				size={list_width_rendered}
				min={PANE_MIN}
				max={row_width - PANE_MIN}
				onpreview={(width) => (preview_width = width)}
				onresize={save_width}
				onreset={() => save_width(null)}
			/>
			<div class="rest p_md">
				<p>list width: {saved_width === null ? 'the default' : `${saved_width}px`}</p>
			</div>
		</div>
		<Code
			lang="ts"
			content={`let row_width = $state.raw(0);
let list_width_rendered = $state.raw(0);
let saved_width: number | null = $state.raw(null); // null: the CSS default
let preview_width: number | null = $state.raw(null);
const list_width = $derived(preview_width ?? saved_width);`}
		/>
		<Code
			content={`<div class="flex" bind:clientWidth={row_width}>
	<div
		id="list"
		class="list"
		style:width={list_width === null ? null : \`\${list_width}px\`}
		bind:offsetWidth={list_width_rendered}
	>
		...
	</div>
	<Splitter
		label="resize the list"
		aria-controls="list"
		pane="before"
		size={list_width_rendered}
		min={100}
		max={row_width - 100}
		onpreview={(width) => (preview_width = width)}
		onresize={(width) => (saved_width = width)}
		onreset={() => (saved_width = null)}
	/>
	<div class="flex:1">...</div>
</div>`}
		/>
		<Code
			lang="css"
			content={`.list {
	flex: none;
	width: 35%;
}`}
		/>
		<p>
			<code>onpreview</code> is called with each size during a drag, and with <code>null</code> when
			the drag ends. <code>onresize</code> is called with the size to keep. Using the preview for
			the layout, as here, resizes the pane live and restores its size if the drag is cancelled.
		</p>
	</TomeSection>
	<TomeSection>
		<TomeSectionHeader text="Stacked" />
		<p>
			A <code>horizontal</code> splitter lies between stacked panes. This one resizes the pane below
			it, so it takes <code>pane="after"</code>:
		</p>
		<div class="example stacked mb_lg">
			<div class="rest p_md">
				<p>The log is {log_height}px tall.</p>
			</div>
			<Splitter
				label="resize the log"
				aria-controls="{id}-log"
				orientation="horizontal"
				pane="after"
				size={log_height_shown}
				min={60}
				max={220}
				onpreview={(height) => (log_preview = height)}
				onresize={(height) => (log_height = height)}
				onreset={() => (log_height = LOG_HEIGHT_DEFAULT)}
			/>
			<div id="{id}-log" class="log p_md" style:height="{log_height_shown}px">
				{#each { length: 12 } as _, i (i)}
					<div>entry {i + 1}</div>
				{/each}
			</div>
		</div>
		<Code
			lang="ts"
			content={`let log_height = $state.raw(120);
let log_preview: number | null = $state.raw(null);`}
		/>
		<Code
			content={`<div class="column">
	<div>...</div>
	<Splitter
		label="resize the log"
		aria-controls="log"
		orientation="horizontal"
		pane="after"
		size={log_preview ?? log_height}
		min={60}
		max={220}
		onpreview={(height) => (log_preview = height)}
		onresize={(height) => (log_height = height)}
		onreset={() => (log_height = 120)}
	/>
	<div id="log" style:height="{log_preview ?? log_height}px">...</div>
</div>`}
		/>
	</TomeSection>
	<TomeSection>
		<TomeSectionHeader text="Keyboard" />
		<ul>
			<li>
				the arrow keys along the axis move the boundary by 16 pixels, and with <kbd>Shift</kbd> by
				64
			</li>
			<li><kbd>Home</kbd> and <kbd>End</kbd> go to <code>min</code> and <code>max</code></li>
			<li>
				<kbd>Enter</kbd>, like a double click, goes back to the default size through
				<code>onreset</code>, and a second one restores the size from before
			</li>
			<li><kbd>Escape</kbd> cancels a drag</li>
		</ul>
	</TomeSection>
	<TomeSection>
		<TomeSectionHeader text="The grab band" />
		<p>
			The grab band is the area you drag. It lies over the edge of the pane that the splitter
			doesn't resize, and covers what's there, such as that pane's scrollbar.
			<code>--splitter_size</code> sets its thickness. To give it room of its own instead, set
			<code>margin: 0</code>:
		</p>
		<Code content={`<Splitter --splitter_size="var(--space_xs)" style="margin: 0" {...props} />`} />
	</TomeSection>
</TomeContent>

<style>
	.example {
		display: flex;
		border: var(--border_width) var(--border_style) var(--border_color_30);
		border-radius: var(--border_radius_xs);
		overflow: hidden;
	}
	.side-by-side {
		height: 220px;
	}
	.stacked {
		flex-direction: column;
		height: 280px;
	}
	.list {
		flex: none;
		width: 35%;
		overflow: auto;
		border-inline-end: var(--border_width) var(--border_style) var(--border_color_30);
	}
	.log {
		flex: none;
		overflow: auto;
		border-top: var(--border_width) var(--border_style) var(--border_color_30);
	}
	.rest {
		flex: 1;
		min-width: 0;
		min-height: 0;
		overflow: auto;
	}
</style>
