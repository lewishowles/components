<template>
	<div
		ref="container"
		class="relative"
		:class="{ 'z-10': isOpen }"
		data-component="combo-box"
		data-test="combo-box"
	>
		<div data-part="input" data-test="combo-box-input">
			<form-input
				ref="input"
				v-model="query"
				v-bind="{ displayLabel, id, placeholder, inputAttributes }"
				@keydown="handleKeydown"
				@focusin="handleFocusin"
				@focusout="handleFocusout"
				@update:model-value="handleInput"
			>
				<slot name="label" />

				<template v-if="havePrefix" #prefix>
					<slot name="prefix" />
				</template>

				<template v-if="haveSuffix" #suffix>
					<slot name="suffix" />
				</template>

				<template #introduction>
					<slot name="introduction" />
				</template>
			</form-input>
		</div>

		<span aria-live="polite" class="sr-only" data-test="combo-box-announcement">
			<template v-if="isOpen">
				<template v-if="haveItems">
					{{ itemCount }} {{ itemCount === 1 ? "result" : "results" }} found. Use the arrow keys to
					navigate.
				</template>
				<template v-else-if="haveQuery">No results found for "{{ query }}".</template>
			</template>
		</span>

		<div
			ref="dropdown"
			:class="resolvedDropdownClasses"
			:inert="!isOpen"
			:data-state="isOpen ? 'open' : 'closed'"
			data-part="dropdown"
			data-test="combo-box-dropdown"
		>
			<loading-indicator v-show="loading" class="p-3" data-test="combo-box-loading">
				<slot name="loading">Loading…</slot>
			</loading-indicator>

			<ul
				v-show="!loading && haveItems"
				v-bind="listboxAttributes"
				class="max-h-64 overflow-y-auto p-1"
				data-test="combo-box-listbox"
			>
				<li
					v-for="entry in internalItems"
					v-bind="{
						id: entry.id,
						key: entry.id,
						'aria-selected': entry.id === activeId,
					}"
					:class="{ 'bg-surface-sunken': entry.id === activeId }"
					class="cursor-pointer rounded-md px-3 py-2"
					role="option"
					data-part="option"
					data-test="combo-box-option"
					@mousedown.prevent="selectOption(entry.id)"
					@mouseenter="activeId = entry.id"
				>
					<slot v-bind="{ item: entry.item, highlighted: entry.id === activeId }">
						{{ entry.item }}
					</slot>
				</li>
			</ul>

			<div
				v-show="!loading && !haveItems && haveQuery"
				class="text-content-muted p-3"
				data-test="combo-box-no-results"
			>
				<slot name="no-results" v-bind="{ query }">No results found for "{{ query }}"</slot>
			</div>
		</div>
	</div>
</template>

<script setup>
/**
 * `combo-box` pairs a search input with a list of results, handling the
 * keyboard, ARIA, and open/close behaviour of the combobox interaction pattern
 * on top of the `useCombobox` composable.
 *
 * It deliberately does not filter. You pass the already-matched `items` (which
 * may come from a single source or several combined into a command menu) and
 * render each one through the default slot. Choosing a result emits it via the
 * `select` event.
 *
 * The `default` slot renders each result's content. The `label` slot provides
 * the input's label. The `introduction` slot provides supporting text beneath
 * the label. The `no-results` slot replaces the empty-results message. The
 * `loading` slot replaces the loading message.
 */
import { arrayLength } from "@lewishowles/helpers/array";
import { callComponentMethod } from "@lewishowles/helpers/vue";
import { cn } from "@/utilities/cn.js";
import { computed, toRef, useSlots } from "vue";
import { isNonEmptySlot } from "@lewishowles/helpers/vue";
import { isNonEmptyString } from "@lewishowles/helpers/string";
import { nanoid } from "nanoid";
import { useComboboxInteraction } from "@/composables/use-combobox/use-combobox-interaction.js";

// The options supplied to this combo box component.
const props = defineProps({
	/**
	 * The results to display, already matched and ordered by the caller. Each
	 * item is rendered through the default slot and emitted as-is when chosen.
	 */
	items: {
		type: Array,
		default: () => [],
	},

	/**
	 * Whether results are currently loading. While loading, a message is shown
	 * in place of the results.
	 */
	loading: {
		type: Boolean,
		default: false,
	},

	/**
	 * Any ID to apply to the input. If an ID is not provided, one is generated
	 * at random. When providing an ID, please make sure that it is unique.
	 */
	id: {
		type: String,
		default: null,
	},

	/**
	 * Whether to display the field label. The label remains available to screen
	 * readers when hidden.
	 */
	displayLabel: {
		type: Boolean,
		default: true,
	},

	/**
	 * Any placeholder to show in the input. This can hint at the kind of value
	 * the user is searching for.
	 */
	placeholder: {
		type: String,
		default: null,
	},

	/**
	 * Whether to open the results above or below the input. The list flips to
	 * the opposite side if it would clip the viewport edge.
	 */
	placement: {
		type: String,
		default: "below",
	},

	/**
	 * Whether to align the results to the start or end of the input. The list
	 * flips to the opposite side if it would clip the viewport edge.
	 */
	align: {
		type: String,
		default: "start",
	},

	/**
	 * Additional classes to apply to the results list, merged on top of its
	 * base styles. Classes that conflict with the base styles override them as
	 * necessary.
	 */
	dropdownClasses: {
		type: [String, Array, Object],
		default: null,
	},
});

// The selection event sent to the parent component.
const emit = defineEmits(["select"]);
// The slots used to decide which optional content is present.
const slots = useSlots();

// The current search query, exposed for two-way binding. Nothing is chosen
// until the user activates a result, so the query is the only model.
const query = defineModel({
	type: String,
	default: "",
});

// A stable prefix for option IDs, shared with the listbox, that keeps them from
// clashing with other IDs on the page.
const listboxId = nanoid();

// Each result paired with the ID used for its element and for keyboard
// navigation. The ID is derived from the result's position rather than the item
// itself, so callers can merge results from several sources without worrying
// about their IDs clashing.
const internalItems = computed(() =>
	props.items.map((item, index) => ({
		id: `${listboxId}-${index}`,
		item,
	})),
);

// The ordered option IDs handed to the combobox for keyboard navigation.
const optionIds = computed(() => internalItems.value.map((entry) => entry.id));
// Whether prefix adornment content has been supplied.
const havePrefix = computed(() => isNonEmptySlot(slots.prefix));
// Whether suffix adornment content has been supplied.
const haveSuffix = computed(() => isNonEmptySlot(slots.suffix));

// The state and actions shared by the combobox interaction.
const {
	activeId,
	closeResults,
	computedAlign,
	computedPlacement,
	handleFocusout,
	handleKeydown,
	inputAttributes,
	inputComponent,
	isOpen,
	isPositioning,
	listboxAttributes,
	openResults,
	placementClasses,
	selectOption,
} = useComboboxInteraction({
	listboxId,
	optionIds,
	onSelect: selectItem,
	/**
	 * Use the combobox container as the dropdown anchor.
	 *
	 * @param  {HTMLElement}  container
	 *     The element containing the search input.
	 *
	 * @returns  {HTMLElement}
	 *     The element used to position the dropdown.
	 */
	positionAgainst: (container) => container,
	placement: toRef(props, "placement"),
	align: toRef(props, "align"),
	/**
	 * Close the results when the dropdown is dismissed.
	 *
	 * This is wrapped in a function because `closeResults` is returned by this
	 * same `useComboboxInteraction` call, so it does not exist yet when the
	 * options are passed.
	 *
	 * @returns  {void}
	 *     Nothing. Dismissing only closes the results.
	 */
	onDismiss: () => closeResults(),
});

// The number of results currently shown.
const itemCount = computed(() => arrayLength(internalItems.value));
// Whether there are any results to show.
const haveItems = computed(() => itemCount.value > 0);
// Whether the user has entered a search query.
const haveQuery = computed(() => isNonEmptyString(query.value));

// The full class list for the results list: base styling merged with the
// resolved position, alignment, and any caller overrides.
const resolvedDropdownClasses = computed(() =>
	cn(
		"absolute reveal-fade-down animate-fast z-10 w-full overflow-hidden rounded-md border border-border bg-surface shadow-lg",
		placementClasses.value,
		computedPlacement.value === "above" ? "bottom-full" : "top-full",
		computedAlign.value === "end" ? "inset-e-0" : "inset-s-0",
		{ "opacity-0": isPositioning.value },
		props.dropdownClasses,
	),
);

/**
 * Handle a result being chosen, emitting the original item and clearing the
 * query ready for the next search.
 *
 * @param  {string}  id
 *     The chosen result's internal ID.
 */
function selectItem(id) {
	// The item matching the selected result ID.
	const entry = internalItems.value.find((entry) => entry.id === id);

	if (!entry) {
		return;
	}

	emit("select", entry.item);

	query.value = "";
}

/**
 * Open or close the results when the user changes the search input.
 *
 * @param  {string}  value
 *     The current search input value.
 */
function handleInput(value) {
	if (isNonEmptyString(value)) {
		openResults();

		return;
	}

	closeResults();
}

/**
 * Re-open the results when the input regains focus, as long as there is a query
 * to show results for.
 */
function handleFocusin() {
	if (haveQuery.value) {
		openResults();
	}
}

/**
 * Move focus to the input.
 */
function triggerFocus() {
	callComponentMethod(inputComponent.value, "triggerFocus");
}

defineExpose({
	triggerFocus,
});
</script>
