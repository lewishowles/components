<template>
	<div class="flex flex-col gap-8 py-8" v-bind="{ id }">
		<div v-if="haveTitle || haveIntroduction" class="flex flex-col gap-3">
			<section-title v-if="haveTitle" v-bind="{ id }">
				<template #title>
					<slot name="title" />
				</template>
			</section-title>

			<div class="space-y-3">
				<slot name="introduction" />
			</div>
		</div>

		<div
			v-if="copy"
			class="border-grey-200 bg-grey-50 dark:bg-grey-950/20 flex justify-end gap-3 rounded-md border p-3 text-sm dark:border-transparent"
			:class="{ 'z-10': isTextSlotsOpen }"
		>
			<copy-content v-bind="{ content: copy }" class="button--muted">Copy code</copy-content>

			<floating-details
				v-show="!useTranslation && haveTextSlots"
				v-model="isTextSlotsOpen"
				details-size-classes="max-w-xs"
				v-bind="{ align: 'right' }"
			>
				<template #summary>Text slots</template>

				<form-layout>
					<form-field
						v-for="(slot, key) in textSlots"
						:key="key"
						v-bind="{ type: slot.type }"
						v-model="textSlots[key].value"
					>
						{{ slot.label }}
					</form-field>

					<ui-button
						class="button--muted self-start"
						icon-start="icon-reload"
						@click="resetTextSlots"
					>
						Reset content
					</ui-button>
				</form-layout>
			</floating-details>
		</div>

		<div class="border-border relative rounded-md border p-4 inset-shadow-sm lg:p-24">
			<slot />

			<div
				v-if="haveComponentModel"
				class="bg-grey-50 dark:bg-grey-950/30 dark:text-grey-200 border-grey-200 text-grey-800 relative mt-12 rounded-md border p-6 dark:border-transparent"
			>
				<pill-badge class="absolute inset-s-0 top-0 ms-6 -translate-y-1/2">Model value</pill-badge>

				<pre>{{ componentModel }}</pre>
			</div>
		</div>

		<code-block v-if="copy">{{ copy }}</code-block>

		<slot name="additional-code" />
	</div>
</template>

<script setup>
/**
 * Renders an interactive component example with copyable code.
 */
import { computed, inject, ref, useSlots, watch } from "vue";
import { deepCopy, isNonEmptyObject, isObject } from "@lewishowles/helpers/object";
import { getSlotText, isNonEmptySlot } from "@lewishowles/helpers/vue";
import { isNonEmptyArray } from "@lewishowles/helpers/array";
import { isNonEmptyString } from "@lewishowles/helpers/string";
import { useStorage } from "@vueuse/core";
import useTranslationMode from "@/docs/composables/use-translation-mode/use-translation-mode";

import SectionTitle from "@/docs/views/fragments/component-page/fragments/section-title/section-title.vue";

// The section ID, the code to copy, and the example's current model value.
const props = defineProps({
	/**
	 * The ID of this section, allow it to be linked to.
	 */
	id: {
		type: String,
		default: null,
	},

	/**
	 * The template to copy.
	 */
	copy: {
		type: String,
		default: null,
	},

	/**
	 * The current model value of the component being represented. If present,
	 * will be displayed alongside the code.
	 */
	componentModel: {
		type: [String, Object, Boolean, Array],
		default: null,
	},
});

// Registers this section with the parent tab's navigation.
const { registerSection } = inject("component-tab");

// Whether a component model value has been provided.
const haveComponentModel = computed(() => {
	if (typeof props.componentModel === "boolean") {
		return true;
	}

	if (typeof props.componentModel === "string") {
		return isNonEmptyString(props.componentModel);
	}

	if (Array.isArray(props.componentModel)) {
		return isNonEmptyArray(props.componentModel);
	}

	if (isObject(props.componentModel)) {
		return isNonEmptyObject(props.componentModel);
	}

	if (props.componentModel !== null) {
		return true;
	}

	return false;
});

// The slots supplied to this documentation fragment.
const slots = useSlots();
// Whether a title has been provided.
const haveTitle = computed(() => isNonEmptySlot(slots.title));
// The text contained in our title slot.
const titleText = computed(() => getSlotText(slots.title));
// Whether an introduction has been provided.
const haveIntroduction = computed(() => isNonEmptySlot(slots.introduction));

// Unique key for persisted playground text-slot values.
const storageKey = computed(() => {
	if (!isNonEmptyString(props.id)) {
		return null;
	}

	return `component-playground:${props.id}`;
});

// Whether the playground can read and write persisted text-slot values.
const haveStorageKey = computed(() => isNonEmptyString(storageKey.value));
// Whether the user is using translation mode.
const { useTranslation } = useTranslationMode();

// We define our text slots as our model so that we can easily access their
// values both here and in the parent component.
const textSlots = defineModel({
	type: Object,
});

// Whether any text slots are present.
const haveTextSlots = computed(() => isNonEmptyObject(textSlots.value));
// Our stored values from last time.
const storedTextSlots = useStorage(storageKey, {});
// A copy of the original text slot values. We refer to these if the user
// chooses to reset data later, which is particularly useful if we save data to
// local storage.
const originalTextSlots = ref({});
// Whether the text slots details is open.
const isTextSlotsOpen = ref(false);

registerSection({ id: props.id, title: titleText.value });

initialise();

/**
 * Initialise the component, determining the starting data for our text slots.
 */
function initialise() {
	originalTextSlots.value = deepCopy(textSlots.value);

	// If we can't determine a key, we won't be able to reliably retrieve data
	// from storage.
	if (!haveStorageKey.value || !isNonEmptyObject(storedTextSlots.value)) {
		return;
	}

	// Initialise values from local storage, where possible.
	for (const slotKey in storedTextSlots.value) {
		if (!Object.prototype.hasOwnProperty.call(storedTextSlots.value, slotKey)) {
			return;
		}

		if (!Object.prototype.hasOwnProperty.call(textSlots.value, slotKey)) {
			return;
		}

		// The saved value for this editable text slot.
		const storedTextValue = storedTextSlots.value[slotKey];

		if (!isNonEmptyString(storedTextValue)) {
			return;
		}

		textSlots.value[slotKey].value = storedTextValue;
	}
}

/**
 * Reset the provided slots to their original value.
 */
function resetTextSlots() {
	textSlots.value = deepCopy(originalTextSlots.value);
}

// When the text slots change (modelValue under the hood), update our stored
// slot values.
watch(
	() => textSlots.value,
	() => {
		if (!haveStorageKey.value) {
			return;
		}

		// Before we store our slots, we remove any extraneous information for
		// brevity.
		storedTextSlots.value = Object.fromEntries(
			Object.entries(textSlots.value).map(([key, slot]) => [key, slot.value]),
		);
	},
	{ deep: true },
);
</script>
