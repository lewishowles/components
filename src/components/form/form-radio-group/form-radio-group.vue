<template>
	<form-input-group
		ref="input-group"
		v-model="internalModel"
		v-bind="{
			id: inputId,
			type: 'radio',
			required: isRequired,
			name,
			descriptionKey,
			variant,
			displayLabel,
			inline,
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
 * A group of radio buttons that selects a single value, laid out by
 * form-input-group. Additional attributes pass directly to form-input-group.
 */
import { computed, inject, ref, useTemplateRef, watch } from "vue";
import { isFunction } from "@lewishowles/helpers/general";
import { isNonEmptyObject, unwrap } from "@lewishowles/helpers/object";
import { isNonEmptyString } from "@lewishowles/helpers/string";
import { callComponentMethod } from "@lewishowles/helpers/vue";
import useFormField from "@/components/form/composables/use-form-field/use-form-field";

// Props owned by this radio wrapper.
const props = defineProps({
	/**
	 * Any ID to apply to this field. If an ID is not provided, one will be
	 * generated at random. Note that when providing an ID, please make sure
	 * that it is unique.
	 */
	id: {
		type: String,
		default: null,
	},

	/**
	 * Our provided model value for our input. We convert this internally into
	 * something that can be provided to our input group.
	 */
	modelValue: {
		type: [String, Number, Boolean],
		default: null,
	},

	/**
	 * Whether this field is required. This is also set automatically when a
	 * `required` validation rule is present on the parent `form-wrapper`.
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
	 * Whether to display options inline (horizontally). This is only
	 * recommended when there are two to three options. Any more than that, and
	 * vertical display is more clear for the user.
	 */
	inline: {
		type: Boolean,
		default: false,
	},

	/**
	 * The root data-component and data-test hooks passed to form-input-group.
	 * This defaults to form-radio-group; form-button-group overrides it when
	 * wrapping this component. It is not part of the public API, so consumers
	 * never set it.
	 */
	componentName: {
		type: String,
		default: "form-radio-group",
	},

	/**
	 * A name for this radio group. If not set, the input ID is used.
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
	 * Additional classes to merge onto every option row. Accepts strings,
	 * arrays, or conditional objects, matching Vue class bindings.
	 */
	optionClasses: {
		type: [String, Array, Object],
		default: null,
	},

	/**
	 * Additional classes to merge onto the options wrapper around option rows.
	 * Accepts strings, arrays, or conditional objects, matching Vue class
	 * bindings.
	 */
	optionsClasses: {
		type: [String, Array, Object],
		default: null,
	},
});

// Notify the parent when the selected value changes.
const emit = defineEmits(["update:modelValue"]);
// The input group whose focus method is exposed by this component.
const inputGroupRef = useTemplateRef("input-group");
// The model provided by the input group, which we intend to transform.
const internalModel = ref({});
// Access to shared form field boilerplate.
const { inputId } = useFormField({ id: props.id });
// Read the required-field rule from an optional parent form host.
const { isFieldRequired } = inject("form", {});
// The field name of our input, preferring the provided name prop.
const fieldName = computed(() => props.name || inputId.value);
// The single selected value extracted from the input group's model.
const underlyingValue = computed(() => unwrap(internalModel.value));

// Whether this field is required, from the explicit prop or a `required`
// rule cascaded from the parent form host, matching form-field.
const isRequired = computed(() => {
	if (props.required) {
		return true;
	}

	return isFunction(isFieldRequired) && isFieldRequired(fieldName.value);
});

// When a new value is provided by the input-group, unwrap it and emit it.
watch(
	internalModel,
	() => {
		if (!isNonEmptyObject(internalModel.value)) {
			return;
		}

		emit("update:modelValue", underlyingValue.value);
	},
	{ deep: true },
);

// When the provided modelValue updates, update our internal model to match.
watch(
	() => props.modelValue,
	() => {
		if (!isNonEmptyString(fieldName.value)) {
			return;
		}

		if (props.modelValue === underlyingValue.value) {
			return;
		}

		internalModel.value = { [fieldName.value]: props.modelValue };
	},
	{ immediate: true },
);

/**
 * Focus the input group when the parent form requests it.
 */
function triggerFocus() {
	callComponentMethod(inputGroupRef.value, "triggerFocus");
}

defineExpose({
	triggerFocus,
});
</script>
