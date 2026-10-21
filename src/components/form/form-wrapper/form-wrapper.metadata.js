// Describe the form wrapper's public API for docs and CLI consumers.
export const formWrapperMetadata = {
	name: "form-wrapper",
	category: "form",
	summary: "A form container that coordinates field registration, validation, and error summaries.",
	props: [
		{
			name: "fieldErrors",
			type: "object",
			default: "{}",
			summary: "Field-level errors from an external source such as an API response.",
		},
		{
			name: "submitErrorsCallback",
			type: "function",
			default: null,
			summary: "Maps a rejected submit Promise into field or general errors.",
		},
		{
			name: "layoutClasses",
			type: "string",
			default: "",
			summary: "Additional classes merged onto the inner form-layout.",
		},
		{
			name: "rules",
			type: "object",
			default: "{}",
			summary:
				"Form-level validation rules, keyed by field name. Each array is checked against full form data on submit for mounted fields. Keep rules that compare fields here. Required and required_if accept false as a value; use accepted when a checkbox must be ticked. Accepted marks the field as required, and only true passes. When both sources name a mounted field, the rules prop's rules run before its mapped rules. Errors map to the named field and the error summary.",
		},
		{
			name: "schema",
			type: "object",
			default: null,
			summary:
				"A whole-object Standard Schema (e.g. Zod, Valibot) validated against the full form data, in addition to rules. Both run together and merge into one per-field result, schema errors first. A whole-object schema can't express cross-field constraints (same, required_if, different, custom); use rules for those.",
		},
		{
			name: "status",
			type: "object",
			default: null,
			summary:
				"Form-wide status feedback shown near the submit button in an accessible live region. Shape: { type: 'success' | 'error' | 'info', message: string | string[] }. Defaults to useForm's own submit-lifecycle status, so most forms need not set this. Pass a value to override with app-driven state (permission errors, session expiry): it takes precedence until cleared. For specific submission failures, use submitErrorsCallback.",
		},
		{
			name: "onSuccess",
			type: "function",
			default: null,
			summary:
				"Called with onSubmit's resolved return value and the submitted form data once a submit succeeds. Use for app-level side effects such as a flash message, closing a modal, or navigating away.",
		},
		{
			name: "onError",
			type: "function",
			default: null,
			summary:
				"Called with onSubmit's rejection error and the submitted form data when a submit fails, before submitErrorsCallback decides whether to swallow the error.",
		},
		{
			name: "onSettled",
			type: "function",
			default: null,
			summary:
				"Called with the submit result, error, and submitted form data after every submit attempt, regardless of outcome.",
		},
		{
			name: "updatePageTitleOnError",
			type: "boolean",
			default: true,
			summary:
				"Whether failed validation prefixes document.title with pageTitleErrorPrefix. Disable for router-managed or app-level title handling.",
		},
		{
			name: "pageTitleErrorPrefix",
			type: "string",
			default: "Error:",
			summary: "Localisable prefix added to document.title after failed validation.",
		},
		{
			name: "readonly",
			type: "boolean",
			default: false,
			summary:
				"When true, all child form-field components become readonly. Use for review-mode or read-only forms.",
		},
		{
			name: "unsavedChangesGuard",
			type: "boolean",
			default: true,
			summary:
				"Whether this form guards against losing unsaved changes: warns on tab close/refresh while dirty, and contributes to the shared dirty-form count that installUnsavedChangesGuard's router guard checks. Set to false for trivial forms where the guard would be unwanted noise.",
		},
		{
			name: "compact",
			type: "boolean",
			default: false,
			summary:
				"When true, reduces vertical spacing in the form. Cascades automatically to form-layout and form-fieldset; no prop needed on child components.",
		},
		{
			name: "fieldTypes",
			type: "object",
			default: "{}",
			summary:
				"Deprecated: use fields[name].valueType. Field type transformations applied to initial and submitted form data, keyed by field name. Each value is nullable-number or nullable-string; a matching fields valueType takes precedence.",
		},
		{
			name: "fields",
			type: "object",
			default: "{}",
			summary:
				"Settings keyed by field name. Each entry can hold any prop, attribute, or event listener accepted by form-field, such as type, inputAttributes, options, or displayLabel. Every field still needs a form-field tag. The form keeps rules, default, valueType, name, modelValue, and onUpdate:modelValue; these do not pass to the field. A setting written on the tag wins; missing or undefined tag values leave the entry in effect. Plain objects merge by key with tag keys winning; arrays, listeners, and other values are replaced. Entry refs and computed values update the field, except id, labelKey, and valueKey, which are read once. Use valueType for nullable-number, nullable-string, epoch-milliseconds, epoch-seconds, or iso-date conversion; it takes precedence over fieldTypes. A default fills a missing or undefined starting value and counts as unchanged. Null and empty strings stay as supplied. Use rules for an array of validation rules. Defaults and rules may each be a plain value, ref, or computed value. Mapped rules apply only while the field is mounted; the rules prop's rules run first when both sources name a mounted field.",
		},
		{
			name: "initialData",
			type: "object | function",
			default: null,
			summary:
				"An object or getter used to seed this form once it resolves. When omitted, modelValue remains the seed source.",
		},
		{
			name: "recordId",
			type: "string | number",
			default: null,
			summary:
				"The stable identifier for the record that identifies the contents of this form. When the record ID changes to a new truthy value, a clean form waits for `initialData` to resolve and reseeds. A dirty form keeps its edits until they are saved or discarded.",
		},
	],
	slots: [
		{
			name: "pre-form",
			summary: "Content rendered above the form fields and outside the form-layout wrapper.",
		},
		{
			name: "default",
			summary: "Form fields. Scoped with isSubmitting and hasErrors.",
		},
		{
			name: "submit-button-label",
			summary: "Required. Label for the submit button.",
		},

		{
			name: "secondary-actions",
			summary: "Secondary buttons placed beside the submit button.",
		},
		{
			name: "tertiary-actions",
			summary: "Additional actions placed below the primary row.",
		},
		{
			name: "actions-label",
			summary: "Accessible label for the form actions group.",
		},
		{
			name: "submit-errors",
			summary:
				"Custom rendering for general submit errors. Includes parsed submit errors without a matching field and root-level rule and schema errors. Scoped with errors: string[].",
		},
		{
			name: "error-summary-title",
			summary: "Title for the error summary block.",
			default: "There is a problem",
		},
	],
	events: [
		{
			name: "submit",
			summary: "Emitted when the form passes validation and the user activates the submit button.",
		},
	],
	methods: [
		{ name: "isSubmitting", summary: "Whether form submission is in progress." },
		{ name: "isDirty", summary: "Whether the form values differ from their initial state." },
		{ name: "resetSubmitButton", summary: "Reset the submit button's loading state." },
		{ name: "setValue", summary: "Set the value for a named field." },
	],
	examples: [
		{
			name: "basic-form",
			label: "Basic form",
			summary: "A form wrapper with required fields, validation, and a submit label.",
			snippet: {
				source: "./examples/basic-form.vue",
			},
		},
	],
};
