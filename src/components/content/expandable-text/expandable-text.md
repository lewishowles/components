# `expandable-text`

Shows a preview of long plain text with a button to reveal the full text and collapse it again. Short or empty text appears unchanged, without a button.

The preview aims to end at a whole word within `maxLength`. If the first word is longer than the limit, the preview ends at the limit without cutting a visible character in half. A trailing hyphenated fragment, opening bracket or opening quote is removed when earlier text remains. Expanding the preview shows the exact value of `text`.

## Slots

### `show-more-label`

Replaces the **Show more** button label while the text is collapsed.

### `show-less-label`

Replaces the **Show less** button label while the full text is visible.

## Props

### `text`

- type: `string`
- default: `""`

The plain text to display. The component has no default slot, so pass the text here.

### `maxLength`

- type: `number`
- default: `160`

The target number of visible characters in the collapsed preview. Must be a positive integer.

## Keyboard interaction

| Key     | Action                                                 |
| ------- | ------------------------------------------------------ |
| `Enter` | Expand or collapse the text when the button has focus. |
| `Space` | Expand or collapse the text when the button has focus. |

## Styling hooks

| Attribute                          | Element | Notes                                     |
| ---------------------------------- | ------- | ----------------------------------------- |
| `data-component="expandable-text"` | Root    | Scope styles to this component            |
| `data-part="text"`                 | Text    | The currently visible text                |
| `data-part="toggle"`               | Button  | The link-styled expand or collapse button |

## Examples

### Basic usage

```html
<expandable-text
	text="This description starts with the details people need first, then continues with background they can reveal when they want to read more."
	:max-length="80"
/>
```

### Custom button labels

```html
<expandable-text :text="description">
	<template #show-more-label>Read the full description</template>
	<template #show-less-label>Show the short description</template>
</expandable-text>
```
