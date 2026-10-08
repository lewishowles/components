<template>
	<div
		ref="groupRef"
		data-component="accordion-group"
		data-test="accordion-group"
		@keydown="handleKeydown"
	>
		<div data-part="controls" class="flex items-center gap-4">
			<ui-button
				icon-start="icon-chevron-down-circled"
				class="hocus:underline text-primary"
				:disabled="areAllPanelsVisible"
				data-test="accordion-group-expand-button"
				@click="showAllPanels"
			>
				<slot name="show-all-panels-label">Expand all</slot>
			</ui-button>

			<ui-button
				icon-start="icon-chevron-up-circled"
				class="hocus:underline text-primary"
				:disabled="areNoPanelsVisible"
				data-test="accordion-group-collapse-button"
				@click="hideAllPanels"
			>
				<slot name="hide-all-panels-label">Collapse all</slot>
			</ui-button>
		</div>

		<div class="divide-border divide-y">
			<slot />
		</div>
	</div>
</template>

<script setup>
/**
 * Groups accordion panels and coordinates their shared controls.
 */
import { computed, isRef, provide, ref, useSlots } from "vue";
import { callComponentMethod, getSlotText } from "@lewishowles/helpers/vue";
import { isFunction } from "@lewishowles/helpers/general";
import { arrayLength, getNextIndex, isNonEmptyArray } from "@lewishowles/helpers/array";

// The options supplied to this accordion group component.
const props = defineProps({
	/**
	 * The heading level to use for all panels.
	 */
	headingLevel: {
		type: String,
		default: "h2",
	},
});

// The slots that supply the show all and hide all button labels.
const slots = useSlots();
// The root element used for arrow key navigation between triggers.
const groupRef = ref(null);
// A reference to each of the panels belonging to this accordion.
const panels = ref([]);
// An overall label for each panel's "Show panel" action.
const showPanelLabel = computed(() => getSlotText(slots["show-panel-label"]));
// An overall label for each panel's "Hide panel" action.
const hidePanelLabel = computed(() => getSlotText(slots["hide-panel-label"]));
// Whether all of the panels are currently visible.
const areAllPanelsVisible = computed(() => panels.value.every((panel) => panel.isVisible === true));
// Whether no panels are currently visible.
const areNoPanelsVisible = computed(() => panels.value.every((panel) => panel.isVisible === false));

/**
 * Register a panel so the group controls can show or hide it.
 *
 * @param  {object}  panel
 *     The panel's visibility state and show and hide actions.
 * @param  {object}  panel.isVisible
 *     A ref indicating whether the panel is shown.
 * @param  {Function}  panel.show
 *     Shows the panel.
 * @param  {Function}  panel.hide
 *     Hides the panel.
 */
function registerPanel({ isVisible, show, hide }) {
	if (!isRef(isVisible) || !isFunction(show) || !isFunction(hide)) {
		return;
	}

	panels.value.push({ isVisible, show, hide });
}

/**
 * Show all panels of the accordion by calling their `show` methods in turn.
 */
function showAllPanels() {
	if (!isNonEmptyArray(panels.value)) {
		return;
	}

	for (const panel of panels.value) {
		callComponentMethod(panel, "show");
	}
}

/**
 * Hide all panels of the accordion by calling their `hide` methods in turn.
 */
function hideAllPanels() {
	if (!isNonEmptyArray(panels.value)) {
		return;
	}

	for (const panel of panels.value) {
		callComponentMethod(panel, "hide");
	}
}

/**
 * Handle arrow key navigation between panel trigger buttons. Focus moves
 * without activating panels (ArrowDown / ArrowUp wrap; Home / End jump).
 *
 * @param  {KeyboardEvent}  event
 */
function handleKeydown(event) {
	if (panels.value.length < 2) {
		return;
	}

	// The keys that move focus between panel triggers.
	const navigationKeys = ["ArrowDown", "ArrowUp", "Home", "End"];

	if (!navigationKeys.includes(event.key)) {
		return;
	}

	// The panel triggers available for keyboard navigation.
	const buttons = Array.from(groupRef.value?.querySelectorAll("[data-part='trigger']") ?? []);

	if (buttons.length === 0) {
		return;
	}

	// The position of the trigger that received the key press.
	const currentIndex = buttons.indexOf(event.target);

	if (currentIndex === -1) {
		return;
	}

	event.preventDefault();

	// The trigger position selected by the navigation key.
	let nextIndex;

	if (event.key === "ArrowDown") {
		nextIndex = getNextIndex(currentIndex, buttons, { wrap: true });
	} else if (event.key === "ArrowUp") {
		nextIndex = getNextIndex(currentIndex, buttons, { reverse: true, wrap: true });
	} else if (event.key === "Home") {
		nextIndex = 0;
	} else {
		nextIndex = buttons.length - 1;
	}

	buttons[nextIndex]?.focus();
}

provide("accordion-group", {
	headingLevel: props.headingLevel,
	hidePanelLabel: hidePanelLabel,
	panelCount: computed(() => arrayLength(panels.value)),
	registerPanel,
	showPanelLabel: showPanelLabel,
});
</script>
