# `form-layout`

`form-layout` is a functional component that adds consistent spacing between elements in a form. Both `form-wrapper` and `form-fieldset` automatically include a `form-layout` element.

A `form-fieldset` placed directly inside the layout gets twice the usual space from the items before and after it, so its fields read as one group. That extra space keeps its default size if you override the layout's gap with your own class.

## Slots

### `default`

The default slot contains the content to wrap.

## Props

`form-layout` provides no props.

## Styling hooks

| Attribute                      | Element | Notes                          |
| ------------------------------ | ------- | ------------------------------ |
| `data-component="form-layout"` | Root    | Scope styles to this component |

## Examples

### Basic usage

```html
<form-layout>
	<form-input v-model="name">Your name</form-input>

	<form-textarea v-model="biography">A little about yourself</form-textarea>
</form-layout>
```
