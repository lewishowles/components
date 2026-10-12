<template>
	<form
		novalidate
		data-component="form-wrapper"
		data-test="form-wrapper"
		:aria-busy="isSubmitting"
		@submit.prevent="handleFormSubmit"
	>
		<form-error-summary
			ref="errorSummaryElement"
			v-bind="{
				errors: errorSummary,
				focusField,
				showErrors: haveErrorSummary,
				testPrefix: 'form-wrapper',
			}"
			class="mb-4"
		>
			<template #title>
				<slot name="error-summary-title">There is a problem</slot>
			</template>
		</form-error-summary>

		<slot name="pre-form" />

		<form-layout v-bind="{ class: layoutClasses }">
			<slot v-bind="{ isSubmitting, hasErrors: haveErrorSummary }" />

			<form-actions>
				<template v-if="haveActionsLabel" #label>
					<slot name="actions-label" />
				</template>

				<alert-message
					v-if="!haveSubmitButtonLabel"
					type="error"
					v-bind="{ live: false }"
					data-test="form-wrapper-submit-button-label-error"
				>
					<template #title>&lt;form-wrapper&gt;</template>

					<p>
						The slot
						<code>`submit-button-label`</code>
						is required to provide a meaningful call to action for the form.
					</p>
				</alert-message>

				<form-submit-feedback
					ref="generalErrorsElement"
					v-bind="{
						errors: generalSubmitErrors,
						showErrors: haveSubmitErrorsSlot || haveGeneralSubmitErrors,
						status: formStatus,
					}"
					test-prefix="form-wrapper"
				>
					<template #submit-errors>
						<slot name="submit-errors" v-bind="{ errors: generalSubmitErrors }" />
					</template>
				</form-submit-feedback>

				<ui-button
					v-if="haveSubmitButtonLabel"
					ref="submitButtonRef"
					type="submit"
					v-bind="{ reactive: true }"
					class="button--primary"
					data-test="form-wrapper-submit-button"
				>
					<slot name="submit-button-label" />
				</ui-button>

				<slot name="secondary-actions" />

				<template #tertiary-actions>
					<slot name="tertiary-actions" />
				</template>
			</form-actions>
		</form-layout>
	</form>
</template>

<script setup>
/**
 * Coordinate form fields, validation, submission, and error feedback.
 */
// oxlint-disable-next-line comments/formatting
// fallow-ignore-file -- "submit" is emitted via useForm's onSubmit callback.
import { provide, ref } from "vue";

import { useFormHost } from "@/composables/use-form-host/use-form-host.js";

// Form-wide settings and callbacks supplied by the parent.
const props = defineProps({
	/**
	 * Field-level errors managed by the parent, usually from an API response.
	 * Each value can be a single message or a list of messages.
	 */
	fieldErrors: {
		type: Object,
		default: () => ({}),
	},

	/**
	 * An optional method that maps a rejected submit Promise into an errors
	 * object. Keys matching registered fields are shown as field errors; other
	 * keys are surfaced as general errors. Return an empty value for errors the
	 * form should not handle; they are re-thrown.
	 */
	submitErrorsCallback: {
		type: Function,
		default: null,
	},

	/**
	 * Called with the value onSubmit resolves with and the submitted form data
	 * after a successful submit. Use this to show a message, close a modal, or
	 * navigate away.
	 */
	onSuccess: {
		type: Function,
		default: null,
	},

	/**
	 * Called with the error onSubmit rejects with and the submitted form data
	 * after a failed submit. Use this to log the error or show a fallback
	 * message for failures that submitErrorsCallback cannot map to a field.
	 */
	onError: {
		type: Function,
		default: null,
	},

	/**
	 * Called with the result, error, and form data after every submit attempt,
	 * regardless of outcome.
	 */
	onSettled: {
		type: Function,
		default: null,
	},

	/**
	 * Additional classes to pass to the inner form-layout, merged via `cn` to
	 * resolve Tailwind conflicts. Useful for overriding the default gap on
	 * compact forms.
	 */
	layoutClasses: {
		type: String,
		default: "",
	},

	/**
	 * Form-level rules keyed by field name. Each array uses the same shape as
	 * `form-field`'s `validation`, but runs against all form data on submit.
	 * This keeps rules together and supports validation across fields.
	 */
	rules: {
		type: Object,
		default: () => ({}),
	},

	/**
	 * A whole-object Standard Schema (e.g. Zod, Valibot) validated against all
	 * form data alongside rules. Both results merge per field. A whole-object
	 * schema cannot express cross-field constraints (same, required_if,
	 * different, custom); use rules for those.
	 */
	schema: {
		type: Object,
		default: null,
	},

	/**
	 * Form-wide status shown near the submit button. By default, this uses
	 * useForm's submit status (success/error). An app-provided status, such as
	 * a permission error or session expiry, takes precedence until cleared.
	 * Use submitErrorsCallback for specific submission failures.
	 * Pass an object with a `type` of `success`, `error` or `info`, and a
	 * `message` that is a string or an array of strings.
	 */
	status: {
		type: Object,
		default: null,
	},

	/**
	 * Whether failed validation adds pageTitleErrorPrefix to the page title.
	 * Disable this when another part of the app manages the title.
	 */
	updatePageTitleOnError: {
		type: Boolean,
		default: true,
	},

	/**
	 * Prefix added to document.title after failed validation.
	 */
	pageTitleErrorPrefix: {
		type: String,
		default: "Error:",
	},

	/**
	 * Whether child form-field components are read-only. Use this for forms
	 * whose values should be visible without allowing edits.
	 */
	readonly: {
		type: Boolean,
		default: false,
	},

	/**
	 * Whether to warn about unsaved changes on tab close or refresh, and
	 * register the dirty form with installUnsavedChangesGuard's router guard.
	 * Set this to false for simple forms where the warning would be unwanted
	 * noise.
	 */
	unsavedChangesGuard: {
		type: Boolean,
		default: true,
	},

	/**
	 * Whether to reduce spacing in the form layout and fieldset headings.
	 * Child form-layout and form-fieldset components follow this setting
	 * without needing their own prop.
	 */
	compact: {
		type: Boolean,
		default: false,
	},

	/**
	 * Field type transformations applied to initial and submitted form data,
	 * keyed by field name. Each value is one of "nullable-number" or
	 * "nullable-string".
	 */
	fieldTypes: {
		type: Object,
		default: () => ({}),
	},

	/**
	 * Settings for each field, keyed by field name. An entry can hold any prop,
	 * attribute, or event listener that `form-field` accepts, and the field
	 * applies it as if it were written on the tag. The form uses `rules` for
	 * validation, `default` for a missing starting value, and `valueType` to
	 * convert the value, and never passes them, `name`, or the field's model to
	 * the field. A setting written on the tag takes precedence: plain objects
	 * such as `inputAttributes` merge key by key, and anything else is
	 * replaced. Refs and computed values update the field when they change,
	 * except `id`, `labelKey`, and `valueKey`, which are read once. Mapped
	 * rules run while the field is mounted, after the `rules` prop's rules for
	 * the same field.
	 */
	fields: {
		type: Object,
		default: () => ({}),
	},

	/**
	 * An object or getter used to seed this form once it resolves. When
	 * omitted, modelValue remains the seed source.
	 */
	initialData: {
		type: [Object, Function],
		default: null,
	},

	/**
	 * The stable ID of the record shown by this form. A new truthy ID reseeds a
	 * clean form after `initialData` resolves. A dirty form keeps its edits
	 * until they are saved or discarded.
	 */
	recordId: {
		type: [String, Number],
		default: null,
	},

	/**
	 * The form's field values. Seeded once from the initial value passed in;
	 * later changes to this prop from outside the form are not reflected.
	 */
	modelValue: {
		type: Object,
		default: () => ({}),
	},
});

// "submit" is emitted by the consumer's `useForm` onSubmit callback, not
// directly within this component.
const emit = defineEmits(["update:modelValue", "submit"]);
// The submit button to reset after a submission attempt.
const submitButtonRef = ref(null);
// The validation summary to focus after field errors.
const errorSummaryElement = ref(null);
// The general error alert to focus after submit errors.
const generalErrorsElement = ref(null);

// Form state and actions shared with fields and the template.
const {
	formData,
	errorSummary,
	haveErrorSummary,
	generalSubmitErrors,
	haveGeneralSubmitErrors,
	isSubmitting,
	isReadonly,
	isDirty,
	status: submitStatus,
	registerField,
	unregisterField,
	updateFieldValue,
	fieldErrorsFor,
	handleFormSubmit,
	resetSubmitButton,
	focusField,
	isFieldRequired,
	formContext,
	formStatus,
	haveSubmitButtonLabel,
	haveSubmitErrorsSlot,
	haveActionsLabel,
} = useFormHost(props, emit, {
	errorSummaryElement,
	generalErrorsElement,
	submitButtonRef,
});

provide("form", formContext);

/**
 * Set a named field value from outside the form.
 *
 * @param  {string}  name
 *     The field name.
 * @param  {unknown}  value
 *     The value to store for the field.
 */
async function setValue(name, value) {
	await updateFieldValue(name, value);
}

defineExpose({ isSubmitting, isDirty, resetSubmitButton, setValue });
</script>
