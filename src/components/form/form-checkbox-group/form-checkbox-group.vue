<template>
	<form-input-group
		ref="input-group"
		v-model="internalModel"
		v-bind="{
			type: 'checkbox',
			required,
			name,
			descriptionKey,
			variant,
			displayLabel,
			componentName,
			optionClasses,
			optionsClasses,
		}"
	>
		<slot />

		<template #optional-indicator>
			<slot name="optional-indicator" />
		</template>

		<template #introduction>
			<slot name="introduction" />
		</template>

		<template #option="{ option, selected, id, name }">
			<slot name="option" v-bind="{ option, selected, id, name }" />
		</template>

		<template #help>
			<slot name="help" />
		</template>

		<template #error>
			<slot name="error" />
		</template>
	</form-input-group>
</template>

<script setup>
/**
 * Present multiple checkbox choices with a shared label and array model.
 */
import { arrayLength } from "@lewishowles/helpers/array";
import { isNonEmptyObject, keys } from "@lewishowles/helpers/object";
import { isNonEmptyString } from "@lewishowles/helpers/string";
import { computed, ref, useTemplateRef, watch } from "vue";
import { callComponentMethod } from "@lewishowles/helpers/vue";

// The group's options, labels, and display settings.
const props = defineProps({
	// Any additional props will pass directly to form-input-group.

	/**
	 * Our provided model value for our input. We convert this internally into
	 * something that can be provided to our input group.
	 */
	modelValue: {
		type: [Array, null],
		default: () => [],
	},

	/**
	 * Whether this field is required.
	 */
	required: {
		type: Boolean,
		default: false,
	},

	/**
	 * Whether to display the group label. The label remains available to screen
	 * readers when hidden.
	 */
	displayLabel: {
		type: Boolean,
		default: true,
	},

	/**
	 * The root data-component and data-test hook value forwarded to
	 * form-input-group. This is set internally, not by users.
	 */
	componentName: {
		type: String,
		default: "form-checkbox-group",
	},

	/**
	 * A name for this checkbox group. If not set, the input ID is used.
	 */
	name: {
		type: String,
		default: null,
	},

	/**
	 * The key needed to find each option's description within its object.
	 */
	descriptionKey: {
		type: String,
		default: "description",
	},

	/**
	 * The visual treatment to apply to each option.
	 */
	variant: {
		type: String,
		default: null,
	},

	/**
	 * Additional classes to merge onto the options wrapper around option rows.
	 * Accepts strings, arrays, or conditional objects, matching Vue class
	 * bindings.
	 */
	optionClasses: {
		type: [String, Array, Object],
		default: null,
	},

	/**
	 * Additional classes for the wrapper around the option rows. Accepts
	 * strings, arrays, or conditional objects, matching Vue class bindings.
	 */
	optionsClasses: {
		type: [String, Array, Object],
		default: null,
	},
});

// The events this component sends to its parent.
const emit = defineEmits(["update:modelValue"]);
// The inner input group, used to move focus into it.
const inputGroupRef = useTemplateRef("input-group");
// The model provided by the input group, which we intend to transform.
const internalModel = ref({});

// The selected values, normalised so that an empty field behaves like no
// selection.
const selectedValues = computed(() => {
	if (!Array.isArray(props.modelValue)) {
		return [];
	}

	return props.modelValue;
});

// When a new value is provided by the input-group, convert it and emit it.
watch(
	internalModel,
	() => {
		if (!isNonEmptyObject(internalModel.value)) {
			return;
		}

		// Emit only when the selection changes to avoid a watcher loop.
		const selectedKeys = keys(internalModel.value).filter((key) => internalModel.value[key]);

		if (
			arrayLength(selectedKeys) !== arrayLength(selectedValues.value) ||
			selectedKeys.some((key, index) => key !== selectedValues.value[index])
		) {
			emit("update:modelValue", selectedKeys);
		}
	},
	{ deep: true },
);

// When the provided modelValue updates, update our internal model to match.
watch(
	() => props.modelValue,
	() => {
		// Updating the selection here cannot loop, because the watcher above
		// emits only when the selection differs from the model.
		const values = selectedValues.value.filter((item) => isNonEmptyString(item));

		// The selected values as a lookup that marks each one as checked.
		const objectValues = values.reduce((objectValues, value) => {
			objectValues[value] = true;

			return objectValues;
		}, {});

		internalModel.value = objectValues;
	},
	{ immediate: true },
);

/**
 * Move focus to the first available option in the input group.
 */
function triggerFocus() {
	callComponentMethod(inputGroupRef.value, "triggerFocus");
}

defineExpose({
	triggerFocus,
});
</script>
