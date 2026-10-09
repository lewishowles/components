<template>
	<field-wrapper
		v-bind="{ haveError, 'data-invalid': haveError || null }"
		data-component="form-textarea"
		data-test="form-textarea"
	>
		<div class="flex flex-col">
			<form-label v-bind="{ id: inputId, required }">
				<slot />

				<template #optional-indicator>
					<slot name="optional-indicator" />
				</template>
			</form-label>

			<conditional-wrapper v-bind="{ wrap: haveIntroduction, tag: 'p' }">
				<slot name="introduction" />
			</conditional-wrapper>
		</div>

		<div
			class="flex transition-shadow"
			:class="{ 'form-field--error': haveError }"
			data-part="field-wrapper"
			data-test="form-input-wrapper"
		>
			<textarea
				ref="inputElement"
				v-model="model"
				class="form-input"
				v-bind="{
					id: inputId,
					placeholder,
					'aria-describedby': describedBy,
					'aria-errormessage': haveError ? errorId : undefined,
					'aria-invalid': haveError ? 'true' : undefined,
					required,
					...inputAttributes,
				}"
			/>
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
 * Wrap a textarea with consistent styling and a linked field label.
 *
 * The `default` slot contains the label for the input. `error` and `help` slots
 * exist for additional descriptive text.
 *
 * We don't attempt to re-use the `form-input` component with a different tag in
 * order to keep things compartmentalised, and because the `form-input` has more
 * features than the textarea (such as prefix and suffix). While the
 * `form-input` itself could use this component as a base, it doesn't feel like
 * a natural extension, and attempting to shoe-horn the prefix/suffix in would
 * remove some of the benefits of inheritance.
 */
import { useTemplateRef } from "vue";
import { callComponentMethod } from "@lewishowles/helpers/vue";
import useFormField from "@/components/form/composables/use-form-field/use-form-field";

import FieldWrapper from "@/components/form/fragments/field-wrapper/field-wrapper.vue";
import FormLabel from "@/components/form/form-label/form-label.vue";
import FormSupplementary from "@/components/form/fragments/form-supplementary/form-supplementary.vue";

// Field identity, guidance, and input attributes.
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
	 * Any placeholder to show in the input. Do not use a placeholder for
	 * critical information. Always use the label and help text as priorities.
	 */
	placeholder: {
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
	 * Whether this field is required.
	 */
	required: {
		type: Boolean,
		default: false,
	},
});

// The textarea value shared with its parent.
const model = defineModel({
	type: String,
});

// The textarea element to focus on request.
const inputElement = useTemplateRef("inputElement");

// IDs and slot state for the label, help text, and error.
const { inputId, errorId, describedBy, haveIntroduction, haveHelp, haveError } = useFormField({
	id: props.id,
});

/**
 * Focus the textarea when the parent form requests it.
 */
function triggerFocus() {
	callComponentMethod(inputElement.value, "focus");
}

defineExpose({
	triggerFocus,
});
</script>
