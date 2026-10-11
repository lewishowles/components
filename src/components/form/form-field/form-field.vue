<template>
	<alert-message
		v-if="showUnknownTypeDiagnostic"
		type="error"
		data-test="form-field-unknown-type-error"
	>
		<template #title>&lt;form-field&gt; &mdash; Unknown type</template>

		Unknown field type `{{ type }}`. Falling back to `text`.
	</alert-message>

	<alert-message
		v-if="showMissingNameDiagnostic"
		type="error"
		data-test="form-field-missing-name-error"
	>
		<template #title>
			&lt;form-field&gt; &mdash;
			<slot />
		</template>

		A parent `form-wrapper` was detected, but no `name` was provided for this field.
	</alert-message>

	<component
		:is="fieldComponent"
		ref="fieldRef"
		v-bind="{ ...$attrs, ...fieldProps }"
		v-model="model"
	>
		<template v-for="slotName in getForwardedSlotNames()" #[slotName]="slotProps">
			<slot :name="slotName" v-bind="slotProps || {}" />
		</template>
		<template #error>
			<slot name="error">
				<ul v-if="haveFieldMessages">
					<li v-for="(message, index) in fieldMessages" :key="`${message}-${index}`">
						{{ message }}
					</li>
				</ul>
			</slot>
		</template>
	</component>
</template>

<script setup>
/**
 * Choose a form control by type and connect it to the parent form.
 */
import {
	computed,
	inject,
	onMounted,
	onUnmounted,
	ref,
	toValue,
	useAttrs,
	useSlots,
	watch,
} from "vue";

import { callComponentMethod, getSlotText } from "@lewishowles/helpers/vue";
import { deepMerge, pick } from "@lewishowles/helpers/object";
import { ensureArray, isNonEmptyArray } from "@lewishowles/helpers/array";
import { isFunction } from "@lewishowles/helpers/general";
import { isNonEmptyString } from "@lewishowles/helpers/string";
import { isNumber } from "@lewishowles/helpers/number";

import useInputId from "@/components/form/composables/use-input-id/use-input-id";
import useOptions from "@/components/form/composables/use-options/use-options";

import FormButtonGroup from "@/components/form/form-button-group/form-button-group.vue";
import FormCheckbox from "@/components/form/form-checkbox/form-checkbox.vue";
import FormCheckboxGroup from "@/components/form/form-checkbox-group/form-checkbox-group.vue";
import FormComboBox from "@/components/form/form-combo-box/form-combo-box.vue";
import FormDate from "@/components/form/form-date/form-date.vue";
import FormFile from "@/components/form/form-file/form-file.vue";
import FormInput from "@/components/form/form-input/form-input.vue";
import FormRadioGroup from "@/components/form/form-radio-group/form-radio-group.vue";
import FormSelect from "@/components/form/form-select/form-select.vue";
import FormTextarea from "@/components/form/form-textarea/form-textarea.vue";

// The public settings used to render this component.
const props = defineProps({
	/**
	 * The control to render for this field. Supported types include:
	 *
	 * - text
	 * - email
	 * - password
	 * - textarea
	 * - checkbox
	 * - radio-group
	 * - checkbox-group
	 * - button-group
	 * - combo-box
	 * - file
	 */
	type: {
		type: String,
		default: null,
	},

	/**
	 * The name of the field. This is required when used within a `form-wrapper`
	 * component, where it is used as the key for the form's data collection. As
	 * such, its uniqueness will be verified by `form-wrapper` when used
	 * together.
	 */
	name: {
		type: String,
		default: null,
	},

	/**
	 * Any additional attributes to pass to the input itself, such as
	 * `autocomplete` or `aria-labelledby`.
	 */
	inputAttributes: {
		type: Object,
		default: null,
	},

	/**
	 * Whether this field is required. When `true`, the `required` attribute is
	 * added to the underlying input. This is also set automatically when a
	 * `required` validation rule is present.
	 */
	required: {
		type: Boolean,
		default: false,
	},

	/**
	 * Whether to display the label for text, select, checkbox, combo-box,
	 * radio-group, checkbox-group, and button-group fields. The label remains
	 * available to screen readers when hidden.
	 */
	displayLabel: {
		type: Boolean,
		default: true,
	},

	/**
	 * Whether a file field allows more than one file. Applies only when the
	 * field type is `file`.
	 */
	multiple: {
		type: Boolean,
		default: false,
	},
});

// The value bound with `v-model`.
const model = defineModel();
// Read fallthrough attributes so a supplied ID can be preserved.
const attrs = useAttrs();
// Generate an appropriate input ID.
const { inputId } = useInputId(attrs.id);
// Form fields may be used without a form host, so we provide a default
// value for our injection in case it isn't provided.
const formContext = inject("form", {});
// The parent callback that returns a field's errors.
const fieldErrorsFor = formContext?.fieldErrorsFor;
// The current values supplied by the parent form.
const formData = formContext?.formData;
// The parent callback used to register this field.
const registerField = formContext?.registerField;
// The parent callback used to remove this field.
const unregisterField = formContext?.unregisterField;
// The parent callback used to report value changes.
const updateFieldValue = formContext?.updateFieldValue;
// Whether the parent form is read-only.
const isReadonly = formContext?.isReadonly;
// The parent callback that says whether a field is required.
const isFieldRequired = formContext?.isFieldRequired;
// Look up the parent form's settings for a field by name, such as its options.
const fieldSettingsFor = formContext?.fieldSettingsFor;

// All error messages for this field, sourced from the wrapper's single merge
// point. Returns an empty array when the field is used outside form-wrapper.
const fieldMessages = computed(() => {
	if (!isFunction(fieldErrorsFor)) {
		return [];
	}

	return fieldErrorsFor(props.name);
});

// Whether we have any field messages to show.
const haveFieldMessages = computed(() => isNonEmptyArray(fieldMessages.value));
// A reference to the field being rendered.
const fieldRef = ref(null);
// The slots provided by the consumer, forwarded dynamically to the field.
const slots = useSlots();
// The default field type.
const defaultType = "text";

// Each field type's component, fixed props, forwarded form-field props, and
// display flags: `displayValue` hides values and `usesOptions` resolves labels.
const fieldTypes = {
	text: {
		component: FormInput,
		forward: ["displayLabel"],
	},
	email: {
		component: FormInput,
		props: { inputAttributes: { type: "email" } },
	},
	time: {
		component: FormInput,
		props: { inputAttributes: { type: "time" } },
	},
	password: {
		component: FormInput,
		props: { inputAttributes: { type: "password" } },
		displayValue: false,
	},
	date: {
		component: FormDate,
	},
	file: {
		component: FormFile,
		forward: ["multiple"],
		displayValue: false,
	},
	textarea: {
		component: FormTextarea,
	},
	checkbox: {
		component: FormCheckbox,
		forward: ["displayLabel"],
	},
	"combo-box": {
		component: FormComboBox,
		forward: ["displayLabel"],
		usesOptions: true,
	},
	"checkbox-group": {
		component: FormCheckboxGroup,
		forward: ["displayLabel", "name"],
		usesOptions: true,
	},
	"radio-group": {
		component: FormRadioGroup,
		forward: ["displayLabel", "name"],
		usesOptions: true,
	},
	"button-group": {
		component: FormButtonGroup,
		forward: ["displayLabel"],
		usesOptions: true,
	},
	select: {
		component: FormSelect,
		forward: ["displayLabel"],
		usesOptions: true,
	},
};

// The field type to use, falling back to the default if an unknown type is
// encountered.
const fieldType = computed(() => {
	if (!Object.hasOwn(fieldTypes, props.type)) {
		return defaultType;
	}

	return props.type;
});

// Whether a given type is set but not present in the field-type registry.
const haveUnknownType = computed(
	() => isNonEmptyString(props.type) && !Object.hasOwn(fieldTypes, props.type),
);

// Whether the unknown-type diagnostic renders; development builds only.
const showUnknownTypeDiagnostic = computed(() => import.meta.env.DEV && haveUnknownType.value);
// The config for the resolved field type.
const fieldConfiguration = computed(() => fieldTypes[fieldType.value]);

// Use the field's options attribute when set, otherwise the options in the
// parent form's settings for this field.
const resolvedOptions = computed(() => {
	if (attrs.options !== undefined) {
		return attrs.options;
	}

	if (!fieldConfiguration.value.usesOptions || !isFunction(fieldSettingsFor)) {
		return undefined;
	}

	return toValue(fieldSettingsFor(props.name)?.options);
});

// Standardised options used to resolve displayed labels for option fields.
const { options: internalOptions } = useOptions(resolvedOptions, {
	labelKey: attrs.labelKey,
	valueKey: attrs.valueKey,
});

// The current displayable value, or undefined when it should be omitted.
const fieldDisplayValue = computed(() => {
	if (fieldConfiguration.value.displayValue === false) {
		return undefined;
	}

	// The current value passed to the selected control.
	const value = model.value;

	/**
	 * Check whether a value can be shown as text.
	 *
	 * @param  {unknown}  value
	 *     The field value to check.
	 *
	 * @returns  {boolean}
	 *     Whether the field value can be displayed.
	 */
	const isDisplayableValue = (value) =>
		isNonEmptyString(value) || isNumber(value) || typeof value === "boolean";

	if (fieldConfiguration.value.usesOptions) {
		// The current value as a list, so single and multiple choices share one
		// path.
		const selectedValues = ensureArray(value);

		// Get the label for each selected value.
		const selectedLabels = selectedValues.map((selectedValue) => {
			// The option that matches this value.
			const selectedOption = internalOptions.value.find((option) => option.value === selectedValue);

			return selectedOption?.label;
		});

		if (
			!isNonEmptyArray(selectedLabels) ||
			selectedLabels.some((label) => !isDisplayableValue(label))
		) {
			return undefined;
		}

		return selectedLabels.join(", ");
	}

	if (!isDisplayableValue(value)) {
		return undefined;
	}

	return value;
});

// The appropriate component to use, based on the determined field type.
const fieldComponent = computed(() => {
	return fieldConfiguration.value.component;
});

// Whether this field should be marked required, from an explicit prop or a
// `required` rule cascaded from the parent form-wrapper.
const isRequired = computed(() => {
	if (props.required) {
		return true;
	}

	return isFunction(isFieldRequired) && isFieldRequired(props.name);
});

// Any additional props to pass to the field, including default props, required
// state, and any provided directly.
const fieldProps = computed(() => {
	// The prop sets merged into the control's props, where later sets win.
	const attributeGroups = [
		{ id: inputId.value },
		fieldConfiguration.value.props,
		pick(props, fieldConfiguration.value.forward),
	];

	if (isRequired.value) {
		attributeGroups.push({ required: true });
	}

	if (props.inputAttributes) {
		attributeGroups.push({ inputAttributes: props.inputAttributes });
	}

	// Cascade form-wrapper readonly to child fields.
	if (isReadonly?.value) {
		attributeGroups.push({ readonly: true });
	}

	if (resolvedOptions.value !== undefined && attrs.options === undefined) {
		attributeGroups.push({ options: resolvedOptions.value });
	}

	return deepMerge(...attributeGroups);
});

// Whether we detect a parent form.
const haveParentForm = computed(() => isFunction(registerField));

// If we have a parent form, whether we have a required name attribute.
const haveNameIfRequired = computed(() => {
	if (!haveParentForm.value) {
		return true;
	}

	return isNonEmptyString(props.name);
});

// Whether the missing-name diagnostic renders; development builds only.
const showMissingNameDiagnostic = computed(() => import.meta.env.DEV && !haveNameIfRequired.value);

// Fires on every model change to keep form-wrapper's data current.
watch(model, () => {
	// Without a name, we can't assign a value.
	if (!haveNameIfRequired.value) {
		return;
	}

	if (isFunction(updateFieldValue)) {
		updateFieldValue(props.name, model.value);
	}
});

// Mirror a parent form value change into this field's local model.
watch(
	() => formData?.value?.[props.name],
	(value) => {
		if (!haveParentForm.value) {
			return;
		}

		model.value = value;
	},
);

// Move the live registration when the reactive field name changes.
watch(
	() => props.name,
	(currentName, previousName) => {
		unregisterFieldByName(previousName);
		registerCurrentField(currentName);
	},
);

// If a parent `form-wrapper` is found, register this field with it. We wait
// until mounted so that composite fields (e.g. form-date) have had a chance
// to render and expose their focusId.
onMounted(async () => {
	// Log one warning per diagnostic case.
	if (import.meta.env.DEV) {
		if (haveUnknownType.value) {
			console.warn(`[form-field] Unknown type "${props.type}". Falling back to "${defaultType}".`);
		}

		if (!haveNameIfRequired.value) {
			console.warn("[form-field] A non-empty `name` is required inside `form-wrapper`.");
		}
	}

	// Without a name, we can't register a field or provide a value.
	if (!haveNameIfRequired.value) {
		return;
	}

	await registerCurrentField(props.name);
});

// Remove the live registration when this field leaves the form.
onUnmounted(() => {
	unregisterFieldByName(props.name);
});

/**
 * Register a named field with the parent form.
 *
 * @param  {string}  fieldName
 *     The name of the field to register.
 */
async function registerCurrentField(fieldName) {
	if (!haveParentForm.value || !haveNameIfRequired.value) {
		return;
	}

	// The active registration with the parent form.
	const registration = await registerField({
		answerSummary: slots["answer-summary"],
		displayValue: fieldDisplayValue,
		/**
		 * Read the label while the form renders so reactive content stays
		 * current. Calling the slot outside a render makes Vue warn.
		 *
		 * @returns  {string}
		 *     The field label as text.
		 */
		label: () => getSlotText(slots.default),
		name: fieldName,
		id: fieldRef.value?.focusId ?? inputId.value,
		triggerFocus,
	});

	if (registration?.hasPreviousValue) {
		model.value = registration.value;
	}
}

/**
 * Remove a named field from the parent form's live registry.
 *
 * @param  {string}  fieldName
 *     The name of the field to unregister.
 */
function unregisterFieldByName(fieldName) {
	if (!haveParentForm.value || !isNonEmptyString(fieldName)) {
		return;
	}

	if (isFunction(unregisterField)) {
		unregisterField(fieldName);
	}
}

/**
 * List the slots forwarded to the selected control.
 *
 * @returns  {string[]}
 *     The slot names except the field's own summary and error slots.
 */
function getForwardedSlotNames() {
	return Object.keys(slots).filter((slotName) => !["answer-summary", "error"].includes(slotName));
}

/**
 * Trigger focus on the field.
 */
function triggerFocus() {
	callComponentMethod(fieldRef.value, "triggerFocus");
}

defineExpose({
	triggerFocus,
});
</script>
