# `form-field`

A general form component for use in [form-wrapper](/src/components/form/form-wrapper/form-wrapper.md), allowing the definition of field properties. Validation is defined on the parent `form-wrapper` via its `rules` prop.

## Slots

Every slot passed to `form-field` is forwarded to the selected field, including its scoped props. Shared slots and commonly used type-specific slots are listed here; see the selected field's docs for its specific slots.

### `default`

Passed through to the `default` slot of the relevant form field, the `default` slot generally contains the label for the form element.

### `answer-summary`

Custom content for this field's answer value in a `form-flow` review row. The row's label and Change control are rendered separately and are not part of this slot. Receives `answer`, `fieldName`, and `label` for reference, for example to build accessible custom content.

By default, non-empty strings, numbers, and booleans are shown. Option-bearing fields show the selected option labels instead of their stored values. Password and file fields, `File` or `Blob` values, and arbitrary objects or arrays have no default answer summary.

For `radio-group`, `checkbox-group`, `button-group`, `combo-box`, and `select`, the answer summary uses the same `options`, `labelKey`, and `valueKey` as the control, whether they come from the parent form's `fields` map or the tag. Settings written on the tag take precedence.

Use this slot to replace a field's default answer or render no content to omit that field's answer. It does not replace or alter validation error summaries.

### `optional-indicator`

Content shown after the label text when the field is not required. Defaults to `(optional)`.

### `empty-option-label`

Content for a select field's empty option. Defaults to the field label.

### `option`

Custom content for one option in a checkbox or radio group. Receives `option`, `selected`, `id`, and `name`.

### `description`

Supporting text shown beneath a checkbox label.

### `remove-button-label`

Content for a file field's remove button. Receives `files`, an array containing the current `File` objects.

## Props

### `type`

- type: `string`
- default: `text`

The type of field. Known types include:

- `text`
- `email`
- `time`
- `password`
- `textarea`
- `select`
- `checkbox`
- `checkbox-group`
- `radio-group`
- `button-group`
- `combo-box`
- `date`
- `file`

Any unknown type will default to `text`.

The `time` type uses the browser's native time input. Its value is the time string the browser gives back, such as `14:30`.

### `name`

- type: `string`
- default: `null`

The name of the field. This is required when used within a `form-wrapper` component, where it is used as the key for the form's data collection. As such, its uniqueness will be verified by `form-wrapper` when used together.

Within `form-wrapper`, a field is registered while it is mounted. If you rename a mounted field by changing `name`, its registration moves to the new name. Unmounting the field unregisters it without removing its value or parent-owned errors.

### `required`

- type: `boolean`
- default: `false`

Whether this field is required. When `true`, the `required` attribute is added to the underlying input. This is also set automatically when the parent [form-wrapper](/src/components/form/form-wrapper/form-wrapper.md)'s `rules` contain `required`, `accepted`, or a matching `required_if` rule for this field, but the prop allows explicit control.

Validation rules are not set on `form-field` directly. Define them on the parent `form-wrapper`'s `rules` prop instead; see the [form-wrapper docs](/src/components/form/form-wrapper/form-wrapper.md) for the available rules.

### `displayLabel`

- type: `boolean`
- default: `true`

Whether to display the label for `text`, `select`, `checkbox`, `combo-box`, `radio-group`, `checkbox-group`, and `button-group` fields. When `false`, the label remains available to screen readers but is visually hidden.

### `multiple`

- type: `boolean`
- default: `false`

Whether a `file` field allows selecting more than one file. When enabled, the field's `v-model` contains an array of `File` objects or `null` instead of a single `File` or `null`. The remove button clears the complete current selection.

### `inputAttributes`

- type: `object`
- default: `null`

Any additional attributes to pass to the input itself, such as `autocomplete` or `aria-labelledby`.

### Additional props

Some field types expose additional props. Props that change a field's value shape belong on `form-field`, so the field type and its value are clear in one place. For example, `multiple` applies to `file` fields.

A parent `form-wrapper` or `form-flow` can supply any prop, attribute, or event listener accepted by `form-field` through the matching entry in its `fields` map. This includes `type`, `inputAttributes`, `multiple`, and the documented `options` prop of option-bearing fields. The form keeps `rules`, `default`, `valueType`, `name`, `modelValue`, and `onUpdate:modelValue`; these keys do not reach the field from the map.

A setting written on the tag takes precedence over the same setting in the map. A missing or `undefined` tag setting leaves the mapped setting in effect, even if the prop has a default. Plain objects such as `inputAttributes` merge by key, with the tag's keys winning; arrays, listeners, and other values are replaced. Mapped refs and computed values update the field when they change, except `id`, `labelKey`, and `valueKey`, which are read once when the field is created.

## Events

### `v-model`

The current value of the underlying form field will be available via `v-model`.

## Examples

### Text field

```html
<form-field name="username">Username</form-field>
```

### Checkbox

```html
<form-field type="checkbox" name="accept_terms">
	By submitting this form, you accept our <link-tag v-bind="{ href: "/terms" external: true }">terms and conditions of sale</link-tag>.
</form-field>
```

### File

```html
<form-field type="file" name="supporting_document">Supporting document</form-field>
```
