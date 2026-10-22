<template>
	<div data-component="tab-group" data-test="tab-group">
		<span v-if="haveLabel" :id="labelId" class="sr-only">
			<slot name="label" />
		</span>

		<div ref="tabBarReference" :class="tabBarClasses" data-part="nav">
			<div
				ref="tabListReference"
				class="-mb-px flex items-end"
				v-bind="{
					class: { 'overflow-x-auto px-1 pbs-1 -mx-1': !wrap, 'flex-wrap': wrap },
					'aria-labelledby': labelId,
				}"
				role="tablist"
				data-part="tab-list"
			>
				<ui-button
					v-for="tab in tabs"
					:key="tab.tabId"
					v-bind="{
						id: tab.tabId,
						role: 'tab',
						'aria-controls': tab.panelId,
						'aria-selected': tab.active,
						tabindex: tab.active ? 0 : -1,
						'icon-start': tab.icon,
					}"
					class="border-b-2 px-[0.875em] py-[0.4em] whitespace-nowrap"
					:class="{
						'border-primary text-primary dark:border-content-strong dark:text-content-strong':
							tab.active,
						'hocus:border-border-strong hocus:text-content-strong dark:hocus:border-content-muted border-transparent text-current':
							!tab.active,
					}"
					data-part="tab"
					data-test="tab-group-tab"
					@click="setActiveTabById(tab.tabId)"
				>
					<component :is="tab.label" v-bind="{ isActive: tab.active }" />
				</ui-button>
			</div>
		</div>

		<slot />
	</div>
</template>

<script setup>
/**
 * Coordinates tab selection, keyboard focus, and the visible tab list.
 */
import { clamp } from "@lewishowles/helpers/number";
import { computed, nextTick, onMounted, provide, ref, useId, useSlots, watch } from "vue";
import { getNextIndex, isNonEmptyArray } from "@lewishowles/helpers/array";
import { isNonEmptyString } from "@lewishowles/helpers/string";
import { onKeyStroke, useFocusWithin, useResizeObserver, useScroll } from "@vueuse/core";
import { isNonEmptySlot } from "@lewishowles/helpers/vue";

// The props control tab activation, selection memory, and wrapping.
const props = defineProps({
	/**
	 * Whether tab activation follows focus automatically or requires a
	 * deliberate keypress. Use "manual" when activating a tab triggers a data
	 * fetch, for example, so the user can browse tabs without firing requests.
	 */
	activation: {
		type: String,
		default: "auto",
	},

	/**
	 * Whether to remember the selected tab, updating the URL and allowing the
	 * appropriate tab to be reinstated on load. Note that when using this
	 * feature, tabs must be given custom IDs, as opposed to the default IDs,
	 * which are randomly generated.
	 */
	rememberSelection: {
		type: Boolean,
		default: false,
	},

	/**
	 * Whether to wrap tabs, or display them in a single line with overflow
	 * indicators (default).
	 */
	wrap: {
		type: Boolean,
		default: false,
	},
});

// The tab group's slots, used to check whether a label was provided.
const slots = useSlots();
// Whether the label slot has non-empty content. An empty label counts as
// missing.
const haveLabel = computed(() => isNonEmptySlot(slots.label));
// A stable group ID links the tab list to its label.
const tabGroupId = useId();
// Stable ID for the label slot content, used for aria-labelledby.
const labelId = computed(() => (haveLabel.value ? `tab-group-label-${tabGroupId}` : undefined));
// The list of available tabs, as registered by `tab-item` components.
const tabData = ref([]);

// An expansion of the basic tab data to allow each tab to have knowledge of
// whether it is currently the active tab.
const tabs = computed(() => {
	if (!isNonEmptyArray(tabData.value)) {
		return [];
	}

	return tabData.value.map((tab) => {
		return {
			active: isActiveTab(tab.tabId),
			...tab,
		};
	});
});

// A reference to the scrolling tab list, used to calculate the indicators and
// to focus a tab button by its position.
const tabListReference = ref(null);
// A reference to our tab bar, containing the tabs within it. This allows us to
// check if any of those tabs currently have focus.
const tabBarReference = ref(null);
// Whether one of our tabs has focus. If so, we allow keyboard navigation of the
// tabs.
const { focused: tabHasFocus } = useFocusWithin(tabBarReference);
// The scroll state controls indicators for tabs outside the visible area.
const { arrivedState, measure } = useScroll(tabListReference, { observe: true });

useResizeObserver(tabListReference, () => measure());

// In development, warn when the label is missing or empty, because the tab
// list then has no accessible name.
onMounted(() => {
	if (import.meta.env.DEV && !haveLabel.value) {
		console.warn("[tab-group] No accessible label found. Provide a `label` slot.");
	}
});

// Classes that expose the current hidden-content indicators.
const scrollIndicatorClasses = computed(() => ({
	"show-left": !arrivedState.left,
	"show-right": !arrivedState.right,
}));

// Classes for the tab bar layout and its scroll indicators.
const tabBarClasses = computed(() => ({
	"wrap-tabs": props.wrap,
	...scrollIndicatorClasses.value,
}));

// The IDs of the current tabs, allowing us to easily check for a tab's
// existence.
const tabIds = computed(() => {
	if (!isNonEmptyArray(tabs.value)) {
		return [];
	}

	return tabs.value.reduce((ids, tab) => {
		// Only registered tabs with IDs can be selected.
		const tabId = tab?.tabId;

		if (isNonEmptyString(tabId)) {
			ids.push(tabId);
		}

		return ids;
	}, []);
});

// The currently active tab by its ID.
const activeTabId = ref(null);

// The index of the currently active tab in the list of tabs.
const activeTabIndex = computed(() =>
	Math.max(
		0,
		tabs.value.findIndex((tab) => tab.tabId === activeTabId.value),
	),
);

// The index of the currently focused tab. In auto mode this always matches
// activeTabIndex; in manual mode it tracks keyboard focus independently so
// arrow keys can move focus without activating.
const focusedTabIndex = ref(0);

// When focus re-enters the tablist, reset the focused position to the active
// tab so keyboard navigation always starts from a predictable position.
watch(tabHasFocus, (hasFocus) => {
	if (hasFocus) {
		focusedTabIndex.value = activeTabIndex.value;
	}
});

provide("tab-group", {
	registerTab,
	activeTabId,
});

/**
 * When using the arrow keys, if a tab is currently focused, navigate forward or
 * backwards through tabs based on the arrow direction.
 */
onKeyStroke(["ArrowUp", "ArrowRight", "ArrowDown", "ArrowLeft"], (event) => {
	if (!tabHasFocus.value) {
		return;
	}

	event.preventDefault();

	// Up and left move towards the preceding tab.
	const isReverse = ["ArrowUp", "ArrowLeft"].includes(event.key);

	if (props.activation === "manual") {
		// Manual activation moves focus without selecting the next tab.
		const nextIndex = getNextIndex(focusedTabIndex.value, tabs.value, {
			reverse: isReverse,
			wrap: true,
		});

		focusedTabIndex.value = nextIndex;

		focusTabByIndex(nextIndex);
	} else if (isReverse) {
		selectPreviousTab();
	} else {
		selectNextTab();
	}
});

/**
 * In manual activation mode, activate the currently focused tab when the user
 * presses Enter or Space.
 */
onKeyStroke(["Enter", " "], (event) => {
	if (!tabHasFocus.value || props.activation !== "manual") {
		return;
	}

	event.preventDefault();

	setActiveTabByIndex(focusedTabIndex.value);
});

/**
 * Register an individual tab with the group.
 *
 * @param  {object}  tab
 *     The details of the tab to be registered.
 */
function registerTab(tab) {
	if (tabData.value.find((existingTab) => existingTab.tabId === tab.tabId) !== undefined) {
		return;
	}

	tabData.value.push(tab);

	if (tab.initiallyActive === true) {
		activeTabId.value = tab.tabId;

		return;
	}

	// Ensure we have an active tab.
	ensureActiveTab();
	// Ensure we update our indicators to accommodate this new tab.
	measure();
}

/**
 * Ensure that at least one of our tabs is marked active. If none are, we
 * activate the first tab as the default.
 */
function ensureActiveTab() {
	if (isNonEmptyString(activeTabId.value)) {
		if (isValidTabId(activeTabId.value)) {
			return;
		}
	}

	setActiveTabByIndex(0, { rememberSelection: false });
}

/**
 * Mark a tab as active at the given index in the tabs array.
 *
 * @param  {number}  index
 *     The index of the tab to activate.
 * @param  {object}  options
 *     Additional options when setting the active tab.
 * @param  {boolean}  [options.rememberSelection=true]
 *     Whether to update the URL for this change. We don't want to do this when
 *     setting the default tab to active, for example.
 */
function setActiveTabByIndex(index, { rememberSelection = true } = {}) {
	if (!isNonEmptyArray(tabs.value)) {
		return;
	}

	// Clamp the requested position to an available tab.
	const internalIndex = clamp(index, 0, tabs.value.length - 1);
	// The ID of the tab at that position.
	const tabId = tabs.value?.[internalIndex]?.tabId;

	setActiveTabById(tabId, { rememberSelection });
}

/**
 * Mark a tab as active given its ID.
 *
 * @param  {string}  tabId
 *     The ID of the tab to mark as active.
 * @param  {object}  options
 *     Additional options when setting the active tab.
 * @param  {boolean}  [options.rememberSelection=true]
 *     Whether to update the URL for this change. We don't want to do this when
 *     setting the default tab to active, for example.
 */
function setActiveTabById(tabId, { rememberSelection = true } = {}) {
	if (!isValidTabId(tabId)) {
		return;
	}

	activeTabId.value = tabId;

	if (
		rememberSelection === true &&
		props.rememberSelection === true &&
		window.location.hash.slice(1) !== tabId
	) {
		window.history.pushState(null, null, `#${tabId}`);
	}
}

/**
 * Select the tab before the currently active one, wrapping if necessary.
 *
 * When selecting a tab, we focus the relevant button.
 */
function selectPreviousTab() {
	// Selection wraps from the first tab to the last.
	const previousIndex = getNextIndex(activeTabIndex.value, tabs.value, {
		reverse: true,
		wrap: true,
	});

	setActiveTabByIndex(previousIndex);
	focusTabByIndex(previousIndex);
}

/**
 * Select the tab after the currently active one, wrapping if necessary.
 *
 * When selecting a tab, we focus the relevant button.
 */
function selectNextTab() {
	// Selection wraps from the last tab to the first.
	const nextIndex = getNextIndex(activeTabIndex.value, tabs.value, { reverse: false, wrap: true });

	setActiveTabByIndex(nextIndex);
	focusTabByIndex(nextIndex);
}

/**
 * Move keyboard focus to the tab at the given position once the tabs have
 * updated. Does nothing when no tab is at that position.
 *
 * @param  {number}  tabIndex
 *     The index of the tab to focus.
 */
async function focusTabByIndex(tabIndex) {
	if (tabIndex < 0 || tabIndex >= tabs.value.length) {
		return;
	}

	await nextTick();

	tabListReference.value?.children[tabIndex]?.focus();
}

/**
 * Determine whether the given tab ID is valid - that is, it exists in the list
 * of currently registered tabs.
 *
 * @param  {string}  tabId
 *     The tab ID to test.
 *
 * @returns  {boolean}
 *     Whether the ID belongs to a registered tab.
 */
function isValidTabId(tabId) {
	if (!isNonEmptyString(tabId)) {
		return false;
	}

	return tabIds.value.includes(tabId);
}

/**
 * Determine whether the given tab ID is the currently active tab.
 *
 * @param  {string}  tabId
 *     The tab ID to check.
 *
 * @returns  {boolean}
 *     Whether the tab is currently active.
 */
function isActiveTab(tabId) {
	return tabId === activeTabId.value;
}
</script>
