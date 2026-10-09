<template>
	<field-wrapper
		v-bind="{ haveError, 'data-invalid': haveError || null }"
		data-component="form-select"
		data-test="form-select"
	>
		<conditional-wrapper
			v-bind="{ wrap: displayLabel || haveIntroduction, tag: 'div' }"
			class="flex flex-col"
		>
			<form-label v-bind="{ id: inputId, required, hidden: !displayLabel }">
				<slot />

				<template #optional-indicator>
					<slot name="optional-indicator" />
				</template>
			</form-label>

			<conditional-wrapper v-bind="{ wrap: haveIntroduction, tag: 'p' }">
				<slot name="introduction" />
			</conditional-wrapper>
		</conditional-wrapper>

		<div
			class="flex transition-shadow"
			:class="{ 'form-field--error': haveError }"
			data-part="field-wrapper"
			data-test="form-input-wrapper"
		>
			<select
				ref="select-element"
				v-model="model"
				class="form-select"
				v-bind="{
					id: inputId,
					'aria-describedby': describedBy,
					'aria-errormessage': haveError ? errorId : undefined,
					'aria-invalid': haveError ? 'true' : undefined,
					required,
					...inputAttributes,
				}"
			>
				<option v-if="allowEmpty" value="">
					<slot name="empty-option-label">
						<slot />
					</slot>
				</option>
				<option v-for="option in internalOptions" :key="option.value" :value="option.value">
					{{ option.label }}
				</option>
			</select>
		</div>

		<form-supplementary v-bind="{ inputId }">
			<template #error>
				<slot name="error" />
			</template>
			<template #help>
				<slot name="help" />
			</template>
		</form-supplementary>
	</field-wrapper>
</template>

<script setup>
/**
 * Wrap a select with consistent styling and a linked field label.
 *
 * The `default` slot contains the label for the select.
 * `error` and `help` slots exist for additional descriptive text.
 */
import { toRef, useTemplateRef } from "vue";
import { firstDefined } from "@lewishowles/helpers/array";
import { getPathValue } from "@lewishowles/helpers/object";
import { callComponentMethod } from "@lewishowles/helpers/vue";
import useFormField from "@/components/form/composables/use-form-field/use-form-field";
import useOptions from "@/components/form/composables/use-options/use-options";

import FieldWrapper from "@/components/form/fragments/field-wrapper/field-wrapper.vue";
import FormLabel from "@/components/form/form-label/form-label.vue";
import FormSupplementary from "@/components/form/fragments/form-supplementary/form-supplementary.vue";

// Options, labels, and attributes supplied to the select.
const props = defineProps({
	/**
	 * The select options. A string supplies both its label and value. An object
	 * can supply `label` and `value`, or keys named by `labelKey` and
	 * `valueKey`.
	 */
	options: {
		type: [Array, Object],
		default: () => [],
	},

	/**
	 * The key needed to find each option's label within its object. If an
	 * individual option is a string or number, this is ignored.
	 */
	labelKey: {
		type: String,
		default: "label",
	},

	/**
	 * The key needed to find each option's value within its object. If an
	 * individual option is a string or number, this is ignored.
	 */
	valueKey: {
		type: String,
		default: "value",
	},

	/**
	 * Whether to allow an empty option. Its label defaults to the field label
	 * and can be overridden via the `empty-option-label` slot.
	 */
	allowEmpty: {
		type: Boolean,
		default: true,
	},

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
	 * Any additional attributes to pass to the input itself, such as
	 * `autocomplete`.
	 */
	inputAttributes: {
		type: Object,
		default: null,
	},

	/**
	 * Whether this field is required. If not required, a field's label is
	 * updated with `optional` text.
	 */
	required: {
		type: Boolean,
		default: false,
	},

	/**
	 * Whether to display the field label. The label remains available to screen
	 * readers when hidden.
	 */
	displayLabel: {
		type: Boolean,
		default: true,
	},
});

// The currently selected option value.
const model = defineModel({
	type: [String, Number],
	default: "",
});

// The select element to focus on request.
const selectElement = useTemplateRef("select-element");

// Standardised options.
const { options: internalOptions } = useOptions(toRef(props, "options"), {
	labelKey: props.labelKey,
	valueKey: props.valueKey,
});

// IDs and slot state for the label, help text, and error.
const { inputId, errorId, describedBy, haveIntroduction, haveHelp, haveError } = useFormField({
	id: props.id,
});

// Without an empty option, keep the current value if it is one of the
// options. Otherwise, select the first option so the select never shows a
// value it cannot hold.
if (!props.allowEmpty && !internalOptions.value.some(({ value }) => value === model.value)) {
	model.value = getPathValue(firstDefined(internalOptions.value), "value");
}

/**
 * Focus the select when the parent form requests it.
 */
function triggerFocus() {
	callComponentMethod(selectElement.value, "focus");
}

defineExpose({
	triggerFocus,
});
</script>
