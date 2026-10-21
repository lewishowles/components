// Metadata for documentation and CLI examples of form-field.
export const formFieldMetadata = {
	name: "form-field",
	category: "form",
	summary:
		"A field that picks its control by type, passes slots and their scoped props through to that control, and connects it to the parent form. Settings can also come from the parent form's fields map, and settings written on the tag take precedence.",
	props: [
		{
			name: "type",
			type: "string",
			default: null,
			values: [
				"text",
				"email",
				"time",
				"password",
				"textarea",
				"checkbox",
				"checkbox-group",
				"radio-group",
				"button-group",
				"combo-box",
				"select",
				"date",
				"file",
			],
			summary:
				"The control to render. The time type uses the browser's native time input, and its value is the time string the browser gives back, such as 14:30.",
		},
		{
			name: "name",
			type: "string",
			required: true,
			summary: "Field name used as the form data key. Must be unique within a form-wrapper.",
		},
		{
			name: "inputAttributes",
			type: "object",
			default: null,
			summary: "Additional attributes forwarded to the underlying input, such as autocomplete.",
		},
		{
			name: "required",
			type: "boolean",
			default: false,
			summary:
				"Whether this field is required. Also set automatically when the parent form-wrapper's rules contain required, accepted, or a matching required_if rule for this field, but the prop allows explicit control.",
		},
		{
			name: "displayLabel",
			type: "boolean",
			default: true,
			summary:
				"Show the label for text, select, checkbox, combo-box, radio-group, checkbox-group, and button-group fields; when false, keep it available to screen readers only.",
		},
		{
			name: "multiple",
			type: "boolean",
			default: false,
			summary: "Allow multiple files when type is file; returns an array from v-model.",
		},
	],
	slots: [
		{
			name: "default",
			summary: "The field label.",
		},
		{
			name: "optional-indicator",
			summary:
				"Content shown after the label when the field is not required. Defaults to (optional).",
		},
		{
			name: "introduction",
			summary: "Introductory text shown above the input.",
		},
		{
			name: "option",
			summary:
				"Custom content for one option. Scoped with option, selected, id, and name for radio-group, checkbox-group, and button-group; combo-box instead provides option, label, value, highlighted, and selected.",
		},
		{
			name: "loading",
			summary: "Content shown while a combo-box is loading.",
		},
		{
			name: "empty",
			summary: "Content shown by a combo-box when no options were supplied.",
		},
		{
			name: "no-results",
			summary:
				"Content shown by a combo-box when options exist but none match the query. Receives query.",
		},
		{
			name: "description",
			summary:
				"Supporting text shown beneath a checkbox label, or custom option descriptions for checkbox and radio groups.",
		},
		{
			name: "empty-option-label",
			summary: "Content for a select field's empty option. Defaults to the field label.",
		},
		{
			name: "prefix",
			summary: "Content placed before the input.",
		},
		{
			name: "suffix",
			summary: "Content placed after the input.",
		},
		{
			name: "error",
			summary: "Custom error content; overrides default validation messages.",
		},
		{
			name: "answer-summary",
			summary:
				"Custom content for this field's answer value in a form-flow review row. The row's label and Change control are rendered separately and are not part of this slot. Receives answer, fieldName, and label for reference. By default, non-empty strings, numbers, and booleans are shown, while option-bearing fields use selected option labels from the options, labelKey, and valueKey the control uses, whether they come from the tag or the parent fields map. Password and file fields, File or Blob values, and arbitrary objects or arrays have no default answer summary. Render no content to omit this field's answer. Does not replace or alter validation error summaries.",
		},
		{
			name: "help",
			summary: "Help text shown below the input.",
		},
		{
			name: "remove-button-label",
			summary: "File remove button content; receives the current files array.",
		},
	],
	examples: [
		{
			name: "minimal",
			label: "Minimal text field",
			summary: "A text field with only a label, name, and type: the smallest valid usage.",
			snippet: {
				slots: {
					default: {
						label: "Field label",
						value: "Username",
					},
				},
				props: {
					name: {
						label: "Field name",
						value: "username",
						isInline: true,
					},
					type: {
						label: "Field type",
						value: "text",
						isInline: true,
					},
				},
			},
		},
		{
			name: "email",
			label: "Required email field",
			summary: "A required email field. Validation rules live on the parent form-wrapper.",
			snippet: {
				slots: {
					default: {
						label: "Field label",
						value: "Email address",
					},
				},
				props: {
					name: {
						label: "Field name",
						value: "email",
						isInline: true,
					},
					type: {
						label: "Field type",
						value: "email",
						isInline: true,
					},
					required: {
						label: "Required",
						value: true,
						type: "boolean",
					},
				},
			},
		},
		{
			name: "textarea",
			label: "Textarea field",
			summary: "A textarea field selected by type.",
			snippet: {
				slots: {
					default: {
						label: "Field label",
						value: "Message",
					},
				},
				props: {
					name: {
						label: "Field name",
						value: "message",
						isInline: true,
					},
					type: {
						label: "Field type",
						value: "textarea",
						isInline: true,
					},
				},
			},
		},
		{
			name: "help-text",
			label: "Field with help text",
			summary: "A text field with a help slot providing additional context beneath the input.",
			snippet: {
				slots: {
					default: {
						label: "Field label",
						value: "Username",
					},
					help: {
						label: "Help text",
						value: "Your username must be unique and cannot be changed later.",
					},
				},
				props: {
					name: {
						label: "Field name",
						value: "username",
						isInline: true,
					},
				},
			},
		},
		{
			name: "prefix-suffix",
			label: "Field with prefix and suffix",
			summary: "A text field using prefix and suffix slots for inline adornments.",
			snippet: {
				slots: {
					default: {
						label: "Field label",
						value: "Website",
					},
					prefix: {
						label: "Prefix",
						value: "https://",
					},
					suffix: {
						label: "Suffix",
						value: ".com",
					},
				},
				props: {
					name: {
						label: "Field name",
						value: "website",
						isInline: true,
					},
				},
			},
		},
	],
};
