import type { Tome } from '#lib/tome.ts';
import introduction from './introduction/+page.svelte';
import ThemeRoot from './ThemeRoot/+page.svelte';
import PendingAnimation from './PendingAnimation/+page.svelte';
import PendingButton from './PendingButton/+page.svelte';
import Popover from './Popover/+page.svelte';
import LibrarySummary from './LibrarySummary/+page.svelte';
import Details from './Details/+page.svelte';
import Dialog from './Dialog/+page.svelte';
import Teleport from './Teleport/+page.svelte';
import Tooltip from './Tooltip/+page.svelte';
import Alert from './Alert/+page.svelte';
import AppShell from './AppShell/+page.svelte';
import Docs from './Docs/+page.svelte';
import LayerGarden from './LayerGarden/+page.svelte';
import Library from './Library/+page.svelte';
import Contextmenu from './Contextmenu/+page.svelte';
import CopyButton from './CopyButton/+page.svelte';
import RadioGroup from './RadioGroup/+page.svelte';
import Redirect from './Redirect/+page.svelte';
import HueInput from './HueInput/+page.svelte';
import Breadcrumb from './Breadcrumb/+page.svelte';
import Card from './Card/+page.svelte';
import Sparkline from './Sparkline/+page.svelte';
import Splitter from './Splitter/+page.svelte';
import Svg from './Svg/+page.svelte';
import SwapButton from './SwapButton/+page.svelte';
import Tabs from './Tabs/+page.svelte';
import csp from './csp/+page.svelte';
import icons from './icons/+page.svelte';
import logos from './logos/+page.svelte';
import theming from './theming/+page.svelte';
import texts from './texts/+page.svelte';
import api from './api/+page.svelte';
import intersect from './intersect/+page.svelte';
import vite_plugin_pkg_json from './vite_plugin_pkg_json/+page.svelte';

// TODO maybe decouple `related` from `Tome` to get bidirectionality for free

// TODO consider with auto-discovery and exported metadata per-component

export const tomes: Array<Tome> = [
	{
		slug: 'introduction',
		category: 'guide',
		Component: introduction,
		related_tomes: ['api'],
		related_modules: [],
		related_declarations: []
	},
	{
		slug: 'theming',
		category: 'guide',
		Component: theming,
		related_tomes: ['ThemeRoot'],
		related_modules: ['theme_state.svelte.ts'],
		related_declarations: ['ThemeRoot', 'ThemeState']
	},
	{
		slug: 'texts',
		category: 'guide',
		Component: texts,
		related_tomes: ['AppShell', 'Docs'],
		related_modules: ['fuz_ui_texts.ts'],
		related_declarations: [
			'FUZ_UI_TEXT_SET',
			'FuzUiTexts',
			'fuz_ui_texts_context',
			'FUZ_UI_TEXTS_EN',
			'SplitText'
		]
	},
	{
		slug: 'api',
		category: 'guide',
		Component: api,
		related_tomes: [],
		related_modules: [],
		related_declarations: []
	},
	{
		slug: 'vite_plugin_pkg_json',
		category: 'helpers',
		Component: vite_plugin_pkg_json,
		related_tomes: ['LibrarySummary'],
		related_modules: ['vite_plugin_pkg_json.ts'],
		related_declarations: ['vite_plugin_pkg_json']
	},
	{
		slug: 'csp',
		category: 'helpers',
		Component: csp,
		related_tomes: [],
		related_modules: ['csp.ts'],
		related_declarations: []
	},
	{
		slug: 'intersect',
		category: 'helpers',
		Component: intersect,
		related_tomes: [],
		related_modules: ['intersect.svelte.ts'],
		related_declarations: []
	},
	{
		slug: 'icons',
		category: 'helpers',
		Component: icons,
		related_tomes: ['logos', 'Svg'],
		related_modules: ['icons.ts'],
		related_declarations: []
	},
	{
		slug: 'logos',
		category: 'helpers',
		Component: logos,
		related_tomes: ['LibrarySummary', 'Svg'],
		related_modules: ['logos.ts'],
		related_declarations: []
	},
	{
		slug: 'Alert',
		category: 'components',
		Component: Alert,
		related_tomes: ['Card'],
		related_modules: [],
		related_declarations: ['Alert']
	},
	{
		slug: 'AppShell',
		category: 'components',
		Component: AppShell,
		related_tomes: ['Docs'],
		related_modules: ['sidebar_state.svelte.ts'],
		related_declarations: [
			'AppShell',
			'SidebarState',
			'sidebar_state_context',
			'MenuLink',
			'ColumnLayout'
		]
	},
	{
		slug: 'Breadcrumb',
		category: 'components',
		Component: Breadcrumb,
		related_tomes: ['Redirect'],
		related_modules: [],
		related_declarations: ['Breadcrumb']
	},
	{
		slug: 'Card',
		category: 'components',
		Component: Card,
		related_tomes: ['Alert'],
		related_modules: [],
		related_declarations: ['Card']
	},
	{
		slug: 'Contextmenu',
		category: 'components',
		Component: Contextmenu,
		related_tomes: [],
		related_modules: ['contextmenu_helpers.ts', 'contextmenu_state.svelte.ts'],
		related_declarations: [
			'Contextmenu',
			'ContextmenuRoot',
			'ContextmenuRootForSafariCompatibility',
			'ContextmenuEntry',
			'ContextmenuCopyEntry',
			'ContextmenuToggleEntry',
			'ContextmenuSubmenu',
			'ContextmenuState'
		]
	},
	{
		slug: 'CopyButton',
		category: 'components',
		Component: CopyButton,
		related_tomes: ['Contextmenu', 'Tooltip'],
		related_modules: [],
		related_declarations: ['CopyButton', 'PasteButton', 'ContextmenuCopyEntry']
	},
	{
		slug: 'Details',
		category: 'components',
		Component: Details,
		related_tomes: [],
		related_modules: [],
		related_declarations: ['Details']
	},
	{
		slug: 'Dialog',
		category: 'components',
		Component: Dialog,
		related_tomes: [],
		related_modules: ['dialog.ts'],
		related_declarations: ['Dialog', 'DialogContent', 'DialogContext']
	},
	{
		slug: 'HueInput',
		category: 'components',
		Component: HueInput,
		related_tomes: [], // TODO externals?
		related_modules: [],
		related_declarations: ['HueInput']
	},
	{
		slug: 'Docs',
		category: 'components',
		Component: Docs,
		related_tomes: ['AppShell', 'Library', 'LibrarySummary'],
		related_modules: [],
		related_declarations: ['Docs']
	},
	{
		slug: 'LayerGarden',
		category: 'components',
		Component: LayerGarden,
		related_tomes: ['logos'],
		related_modules: ['layer_garden.ts', 'stack_logos.ts'],
		related_declarations: ['LayerGarden', 'create_layer_garden']
	},
	{
		slug: 'Library',
		category: 'components',
		Component: Library,
		related_tomes: ['Docs', 'LibrarySummary', 'api'],
		related_modules: [],
		related_declarations: ['Library']
	},
	{
		slug: 'LibrarySummary',
		category: 'components',
		Component: LibrarySummary,
		related_tomes: ['api', 'logos'],
		related_modules: [],
		related_declarations: ['LibrarySummary']
	},
	{
		slug: 'PendingAnimation',
		category: 'components',
		Component: PendingAnimation,
		related_tomes: ['PendingButton'],
		related_modules: [],
		related_declarations: ['PendingAnimation']
	},
	{
		slug: 'PendingButton',
		category: 'components',
		Component: PendingButton,
		related_tomes: ['PendingAnimation', 'Popover', 'SwapButton'],
		related_modules: [],
		related_declarations: ['PendingButton']
	},
	{
		slug: 'Popover',
		category: 'components',
		Component: Popover,
		related_tomes: ['PendingButton', 'Tooltip'],
		related_modules: ['popover.svelte.ts', 'anchor_placement.ts', 'position_helpers.ts'],
		related_declarations: ['Popover', 'PopoverButton', 'ConfirmButton', 'place_at_anchor']
	},
	{
		slug: 'RadioGroup',
		category: 'components',
		Component: RadioGroup,
		related_tomes: ['Tabs', 'ThemeRoot'],
		related_modules: ['radio_helpers.ts'],
		related_declarations: [
			'RadioGroup',
			'ColorSchemeInput',
			'ContrastInput',
			'ThemeInput',
			'radio_handle_keydown'
		]
	},
	{
		slug: 'Redirect',
		category: 'components',
		Component: Redirect,
		related_tomes: ['Breadcrumb'],
		related_modules: [],
		related_declarations: ['Redirect']
	},
	{
		slug: 'Sparkline',
		category: 'components',
		Component: Sparkline,
		related_tomes: ['Svg'],
		related_modules: ['sparkline.ts'],
		related_declarations: ['Sparkline']
	},
	{
		slug: 'Splitter',
		category: 'components',
		Component: Splitter,
		related_tomes: ['AppShell'],
		related_modules: [],
		related_declarations: ['Splitter']
	},
	{
		slug: 'Svg',
		category: 'components',
		Component: Svg,
		related_tomes: ['logos', 'Tooltip'],
		related_modules: ['svg.ts'],
		related_declarations: ['Svg', 'Icon']
	},
	{
		slug: 'SwapButton',
		category: 'components',
		Component: SwapButton,
		related_tomes: ['PendingButton', 'Svg'],
		related_modules: [],
		related_declarations: ['SwapButton', 'Svg']
	},
	{
		slug: 'Tabs',
		category: 'components',
		Component: Tabs,
		related_tomes: ['Breadcrumb'],
		related_modules: ['page_helpers.ts'],
		related_declarations: ['Tabs', 'Tab', 'MenuLink']
	},
	{
		slug: 'Teleport',
		category: 'components',
		Component: Teleport,
		related_tomes: [],
		related_modules: [],
		related_declarations: ['Teleport']
	},
	{
		slug: 'Tooltip',
		category: 'components',
		Component: Tooltip,
		related_tomes: ['Popover'],
		related_modules: ['tooltip_state.svelte.ts', 'anchor_placement.ts', 'position_helpers.ts'],
		related_declarations: ['tooltip', 'TooltipState', 'Tooltip']
	},
	{
		slug: 'ThemeRoot',
		category: 'components',
		Component: ThemeRoot,
		related_tomes: ['theming', 'RadioGroup'],
		related_modules: [],
		related_declarations: ['ThemeRoot', 'ColorSchemeInput', 'ContrastInput', 'ThemeInput']
	}
];
