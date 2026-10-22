# Changelog

## 3.7.0 - 2026-10-22

### Features

- `expandable-text` shows a preview of long plain text that ends at a whole word, with a button to reveal or collapse the full text and slots to replace the button labels.
- `data-table` can replace narrow card content with the `row-card` slot and link each card to its row view with `rowLink`, with a `row-link-label` slot for the link name.
- `data-table` shows each column's label beside its value in narrow cards.
- `data-table` sortable headings show a two-way arrow before a sort is chosen
- `data-table` server sort state includes `field`, taken from a string `sortSource` or the column key.
- `form-wrapper` and `form-flow` can load and submit dates stored as epoch milliseconds, epoch seconds or `YYYY-MM-DD` strings. Set `fields[name].valueType` to `epoch-milliseconds`, `epoch-seconds` or `iso-date`, and the date field shows the stored date and submits it in the same format. If the date is unchanged, the original stored value, including its time of day, is kept.
- `form-field` accepts `time` as a field type and renders a native time input.
- `form-field` can take props from the parent form's `fields` map. Props written on the field take priority.
- `form-combo-box` shows matching options in order of closeness by default.
- `pill-badge` scales its spacing with the badge's text size.
- `heading-1` to `heading-5` utility classes are available through `styles/typography`, the main stylesheet and the full `styles` entry.
- `form-wrapper` has an `accepted` validation rule for checkboxes that must be ticked. It marks the field as required, and only `true` passes.
- The date helpers have a built-in `time` format (`{ timeStyle: "short" }`) that `display-date` and `form-date` can use.
- `components form [file] [--fields]` generates a complete Vue form from a field list in a file or piped input. `--fields` outputs only the fields in content cards.

### Changed

- The package now requires Node.js 24 or later.
- `form-wrapper` treats `false` as a value for `required` and `required_if` validation, so an unticked checkbox marked `required` no longer blocks submission. Use the new `accepted` rule when a checkbox must be ticked.
- The package now uses `@lewishowles/helpers` 3. Apps that call `configureDateHelpers` should upgrade their own `@lewishowles/helpers` to version 3, or `display-date` and `form-date` won't pick up their date settings.

### Fixes

- `data-table` cards keep their last border and place the row checkbox in its own column beside the content. The card link's focus ring is no longer clipped at the table's edge. The sort and select-all controls sit last in the toolbar, directly above the first card.
- Calling `setValue` on `form-wrapper` or `form-flow` straight after a field mounts no longer reverts to the value the field started with.
- `data-table` lets `headingClasses`, `cellClasses` and `columnClasses` replace conflicting built-in classes, including minimum widths. Its search field no longer shrinks, and long words wrap in narrow cards.
- `tab-group` expects a `label` slot to name the tab list, and warns in development when it is missing or empty. Tab buttons sit directly inside the tab list for keyboard and screen reader use.
- `form-date` links its error, introduction and help text to the date group for screen readers.
- `accordion-panel` lets titles fill the available width. Disabled accordion show/hide-all links have the correct background colour.
- `form-radio-group` accepts boolean option values.
- `form-fieldset` has corrected spacing around its introduction.
- `form` controls have stronger border contrast. Success, info and dark-mode warning fills have stronger text contrast.
- The CLI shows a clear error with a usage hint when a stylesheet or snippet command is unknown or missing.
- The published package no longer includes test files.

## 3.6.1 - 2026-10-07

### Fixes

- `data-table`: narrow columns no longer shrink to 1px in card view.

## 3.6.0 - 2026-10-05

### Features

- `form-wrapper`: a `fields` setting that lets fields read their options and value types from one place, fills in field defaults, and applies its rules only to fields on the form.
- `data-table`: shows rows as cards when the table is narrow, with labelled card fields.
- `data-table`: a `narrowLayout` option to keep horizontal scrolling at narrow widths instead of switching to cards.
- Animation: reveal and stagger utilities have been added to CSS.

### Changes

- `base-modal` now waits for its fade-out to finish before reporting that the dialog has closed.

### Fixes

- `base-modal` reports Escape and other browser-triggered closes.
- `data-table`: setting `enableSort` to false turns sorting off; heading slots receive the configured column label; a custom caption only gets the sorted hint once a column is sorted.
- `form-select` keeps an existing value when there is no empty option, and accepts number values without a type warning.
- Form label, help and error slots are only called while rendering.
- Inline card options stay the same height.
- `pill-badge` has its stronger dark-mode colours back.

### Deprecated

- The animation delay utilities. Use the new stagger utilities instead. The delay utilities will be removed in the next major version.

## 3.5.0 - 2026-09-23

### Features

- Adds the `icon-minus` icon.
- `modal-dialog` passes its subtitle slot through to the title.

### Changes

- `content-card` headers and footers now have a default background.
- The library now declares its CSS cascade layer order and places button styles in a layer. Check project overrides that relied on unlayered specificity.

### Fixes

- Projects can override the layout of form options.
- Projects can resize icon-only buttons.
- Fixes the `link--ghost` selector typo.
- `content-card` aligns its footer correctly.
- `modal-dialog` displays correctly in dark mode.
- Breadcrumb spacing and styling are tidied.
- `form-flow` uses the Tailwind `lg` breakpoint for scrolling on narrow viewports.

## 3.4.6 - 2026-09-14

### Fixes

- `combo-box`: adds missing `prefix` and `suffix` slots for the underlying `form-input`.

## 3.4.5 - 2026-09-13

### Changes

- Dark mode colours should be more consistent across the board, and follow a more similar hierarchy to light mode.

## 3.4.4 - 2026-09-11

### Fixes

- `modal-dialog` keeps the close button focus ring clear, and hides the focus ring when the dialog is opened with a pointer.
- `form-flow` scrolls the focused field into view instead of the top of the screen.
- Standard icons are removed from the accessibility tree, since they are always paired with a label.

## 3.4.3 - 2026-09-10

### Fixes

- `use-form` no longer leaves a form reading as having unsaved changes on submit.
- `use-flash-messages` adds `clearMessage(id)` to remove a single message.

## 3.4.2 - 2026-09-10

### Fixes

- `data-table` fixes an issue where some elements in the toolbar would be squashed to zero width.

## 3.4.1 - 2026-09-10

### Fixes

- `form-button-group` stacks its options vertically in narrow containers, keeping the joined horizontal styling at wider ones.
- `form-input-group` no longer leaves an empty label wrapper and its spacing behind when `displayLabel` is false. The legend stays available to screen readers.
- `data-table` lets the toolbar wrap and its items shrink at small widths, so the search field and controls stay usable.
- `form-radio-group` declares its `inline` option directly rather than relying on it reaching `form-input-group` as a fallthrough attribute. The layout it produces is unchanged.

## 3.4.0 - 2026-09-08

### Features

- `data-table` columns can take their display content from a `source`, so a column can show a value the row doesn't hold directly.
- `data-table` columns can sort by a nested or computed value rather than the displayed cell content.
- `data-table` adds the actions column for you when you define an `#actions` slot.

### Fixes

- `data-table` treats dotted column IDs as literal config keys, so a key containing a dot no longer breaks cell content, search, or sorting.
- `data-table` keeps the toolbar and column configuration visible when there is no data to display.
- `data-table` keeps button and radio groups from collapsing when they sit next to items that grow.
- `floating-details` aligns to its trigger without being affected by overflow further up the tree.
- `form-combo-box` forwards its `prefix` and `suffix` slots to `form-input`.
- `form-flow` scrolls the auto-focused field or title into view when it starts off-screen.
- `form-label` no longer renders an empty label when there is no label text.
- `form` honours `displayLabel` on radio, checkbox, and button group fields.
- `form` scales control spacing with font size.
- `donut-chart` requires a `label` slot. Without one it logs a development warning and doesn't render.
- `content-card` gives card sections a default surface colour.
- Dark mode surfaces get darker as they sink, matching light mode, and field styles are tweaked to suit.

## 3.3.2 - 2026-09-02

### Fixes

- `form-screen` keeps `autoFocus` and `autoAdvance` reactive after registration.
- `form-combo-box` highlights the selected dropdown option.
- `form` removes a leftover rounded corner on row-mode card options.

## 3.3.1 - 2026-09-02

### Fixes

- `form-flow` exposes `activeScreenId` via `defineExpose`.
- `form-combo-box` aligns the dropdown with the field wrapper when showing an error.
- `form` improves styling for wrapped inline style input-group cards.

## 3.3.0 - 2026-09-01

### New features

- `form-flow` exposes the active screen's id on the default slot.
- `form-date` syncs its value when the date is changed from outside the field.
- `form-field` syncs its value when `formData` changes externally.
- `form-input-group` now supports `optionsClasses` for the options wrapper.

### Fixes

- `form-flow` no longer clears screen completion on every field edit.
- `form-flow` scrolls to the top on screen change, but not when the flow is already visible.
- `form-flow` no longer focuses a screen's title on the form's initial render.
- `form-input-group` labels no longer collapse in on themselves in inline mode.
- `form-input-group` joins inline card options into one divided box.
- `step-indicator` renders equal-width step segments instead of a continuous progress bar, improving its appearance when used in a form.
- Form fields always have a surface background.

## 3.2.1 - 2026-08-30

### Fixes

- Bring font sizes in line across `data-table` and `form-screen`.

## 3.2.0 - 2026-08-30

### New features

- Add `form-flow` and `form-screen` for building multi-step, multi-page forms.
- Add `form-combo-box`, a searchable form field that filters options. Registered as the `combo-box` field type in `form-field`.
- `form-input-group` supports `optionClasses` for custom option styling.
- `accordion-panel` warns in development when a title has no accessible text.
- `useForm`'s return value adds `validate()`.

### Fixes

- `form-wrapper` and `form-field` share a single `form` provide/inject key (previously `form-wrapper`).
- Unregistered form fields are unregistered on unmount or type change, and excluded from submitted form data, so removed fields no longer linger in validation state or submissions.
- `form-field` preserves a supplied `id` instead of always regenerating one, warns when an unknown field type is provided, and shows an error if a required field has no `name`.
- `form-field` forwards slots that are added or removed after mount.
- `form-button-group` styles its segmented layout entirely through CSS.
- `form-input-group`'s container query now correctly picks up theme colour changes, instead of freezing at the value present on load.
- `alert-message` uses dedicated info tokens for the info intent colour.
- `donut-chart` warns when no accessible label is provided.
- `summary-details` warns if the summary contains no content.
- `loading-skeleton` omits the live region when no label is provided.
- Focus rings are no longer clipped by overflow in more cases.
- The font stack now matches Tailwind's, fixing Japanese character rendering on Windows.
- Buttons align better at smaller font sizes.
- Unused colour families are no longer stripped from the build.

## 3.1.4 - 2026-08-11

### Fixes

- `combo-box` supports `displayLabel`, so its label can be visually hidden while remaining available to screen readers, matching `form-field`, `form-input`, and `form-select`.
- `form-field` forwards `displayLabel` to checkbox fields.

## 3.1.3 - 2026-08-11

### Fixes

- Form field focus rings sit inside the border box, so they align with `ui-button` focus rings.
- `ui-button` uses semantic colour tokens, and its primary and danger variant focus rings now use the hover/focus colour, since that's the colour showing when the ring appears.

## 3.1.2 - 2026-08-11

### Fixes

- `form-input`, and `form-select` (and via `form-field`) align correctly when they have visually hidden labels.
- `form-input` (and via `form-field`) now properly sizes prefixes and suffixes.

## 3.1.1 - 2026-08-11

### Fixes

- `floating-details`, `dropdown-menu`, and `overlay-sheet` keep long sheet content scrollable within the capped dialog.

## 3.1.0 - 2026-08-10

### New features

- `form-field`, `form-input`, and `form-select` support `displayLabel` to keep labels available to screen readers while hiding them visually.
- Button variants can be applied responsively with Tailwind utilities.

### Fixes

- `modal-dialog` accepts `aria-label` when no visible title is provided and no longer leaves focus on its title when it opens.
- The CLI ships component snippets from their source examples.
- Pagination, icon-only links, and small-screen action layouts display more cleanly.
- Directional styles now support right-to-left layouts consistently.
- Animation utilities include browser delay fallbacks.

## 3.0.5 - 2026-08-04

### Fixes

- `form-date` adds `inputmode="numeric"` to date fields to show an appropriate keyboard on mobile devices.
- `modal-dialog` scrolls long content in its body while keeping the close button and actions bar visible.

## 3.0.4 - 2026-08-03

### Fixes

- `link-tag` properly align icons within a link tag.

## 3.0.3 - 2026-08-03

### Fixes

- `data-table` keeps server-mode controls available while a new page loads.
- `app-pagination` displays more cleanly on narrow screens.

## 3.0.2 - 2026-08-03

### Fixes

- Fixes a clash between Temporal-polyfill versions

## 3.0.1 - 2026-08-03

### Fixes

- `data-table` keeps wide content contained within its scrollable region and correctly reports when content overflows, avoiding page-level horizontal scrolling.
- `modal-dialog` now displays correctly on long, narrow pages.
- `form-wrapper` applies synchronous initial data immediately.
- `ui-button` icon-only controls use the intended square sizing.
- Tailwind utility classes can override component defaults where consumers apply utility classes.

### Performance

- The documentation code highlighter now bundles only the languages and theme it uses.

## 3.0.0 - 2026-07-31

### Breaking changes

- `modal-controller` no longer wraps pushed components in its own `base-modal`. Each component opened via `openModal` is now expected to be fully self-contained: render its own `modal-dialog`, and call the `onClose` prop it receives when its dialog closes (`@dialog:close="onClose?.()"`). This removes the previous double-`<dialog>` nesting that occurred if a pushed component tried to render `modal-dialog` itself. You don't need to declare or forward `inert` yourself: as long as your component's own root doesn't declare `inert` as one of its own props, Vue's attribute fallthrough carries it straight through to `modal-dialog`.

```html
<!-- Before: modal-controller supplied the dialog chrome, only content was needed -->
<template>
	<p>Are you sure you want to delete this user? This cannot be undone.</p>

	<ui-button @click="onClose">Delete user</ui-button>
</template>

<!-- After: the component owns its own modal-dialog -->
<template>
	<modal-dialog @dialog:close="onClose()">
		<template #title>Delete user</template>

		<p>Are you sure you want to delete this user? This cannot be undone.</p>

		<template #actions>
			<ui-button @click="onClose">Delete user</ui-button>
		</template>
	</modal-dialog>
</template>

<script setup>
	defineProps({
		/**
		 * Called when this modal should close, provided by modal-controller.
		 */
		onClose: {
			type: Function,
			default: null,
		},
	});
</script>
```

`modal-controller` now also runs any `onClose` you pass to `openModal` yourself before popping the modal, so you can react to a modal closing for any reason (confirm, cancel, the built-in close button, Escape) without needing to reimplement stack-popping:

```js
openModal(DeleteAccountConfirm, {
	onConfirm: () => deleteAccount(),
	onClose: () => trackDialogDismissed("delete-account"),
});
```

- `modal-dialog`'s `initiallyOpen` prop now defaults to `true` (matching `base-modal`), so it opens itself immediately unless explicitly told not to. Previously it defaulted to `false`, relying on `modal-controller` to open it via the `base-modal` wrapper it no longer provides. If you were relying on the old default to keep a standalone `modal-dialog` closed until you opened it yourself, pass `:initially-open="false"` explicitly.
- `modal-dialog` gained an `inert` prop, forwarded to its internal `base-modal`, for use when stacking modals via `modal-controller`.
- `modal-dialog` now merges user-provided classes, instead of overriding them.
- `form-radio-group`, `form-checkbox-group`, and `form-field` no longer support a whole-array `#options` slot, which received the full option list and required you to loop over it yourself. Use the new per-option `#option` slot instead, called once per option with `{ option, selected, id, name }`.

```html
<!-- Before -->
<form-radio-group v-model="value" v-bind="{ options }">
	<template #options="{ options, name }">
		<label v-for="option in options" :key="option.value">
			<input type="radio" v-bind="{ name, value: option.value }" v-model="value" />
			{{ option.label }}
		</label>
	</template>
</form-radio-group>

<!-- After -->
<form-radio-group v-model="value" v-bind="{ options }">
	<template #option="{ option, selected, id, name }">
		<label>
			<input type="radio" v-bind="{ name, value: option.value }" v-model="value" />
			{{ option.label }}
		</label>
	</template>
</form-radio-group>
```

`form-field` forwards the same `#option` slot, plus a `description` slot (used by checkbox descriptions), to whichever control it renders.

Its `button-group` type also dropped the redundant `form-` prefix.

```html
<!-- Before -->
<form-field name="role" type="form-button-group" v-bind="{ options }">Role</form-field>

<!-- After -->
<form-field name="role" type="button-group" v-bind="{ options }">Role</form-field>
```

- `summary-details` no longer floats. The `floating`, `align`, `placement`, and `closeWithClickOutside` props have been removed. Floating, positioned disclosures (popovers, menus, tooltips anchored to a trigger) are `floating-details`' job; `summary-details` is for inline, in-flow disclosures only. `closeWithEscape` is unaffected and stays on `summary-details`.

```html
<!-- Before: summary-details used as a floating popover -->
<summary-details floating placement="bottom" align="start" close-with-click-outside>
	<template #summary>More info</template>

	Extra detail shown in a floating panel.
</summary-details>

<!-- After: use floating-details for the same behaviour -->
<floating-details placement="bottom" align="start" close-with-click-outside>
	<template #summary>More info</template>

	Extra detail shown in a floating panel.
</floating-details>
```

### `data-table` server mode and controlled selection

Adds a new `mode="server"`, which hands paging, sorting, filtering, and searching to your own query instead of doing it client-side. Bind `v-model:state` for the controlled `{ page, itemsPerPage, sort, filters }` object, and supply `totalRows`, `loading`, and `error` alongside whatever page of rows you fetch; `data-table` renders that page directly without further local filtering, sorting, or slicing. Client mode (the default) is unchanged.

Selection (`enableSelection` plus a plain `v-model`) now reads its initial value from your bound `v-model` as well as writing user changes back to it, so selection can be controlled externally in both directions rather than only observed. Selected rows are matched by the `rowKey` prop (default `"id"`), which also lets server mode preserve selected rows that are outside the currently loaded page. Select-all only ever affects the current page.

### Form option descriptions, card variants, and custom content

- `form-radio-group` and `form-checkbox-group` options can include descriptions, use `variant="card"` to highlight selected options, and expose the per-option `#option` slot for custom content.
- `form-checkbox` now supports a `description` slot and `variant="card"`.
- Option descriptions are exposed via `aria-describedby` rather than folded into each option's accessible name, so screen readers announce them as supplementary information rather than as part of the label.

### `form-wrapper` async `initialData` and `recordId`

`form-wrapper` now accepts the same `initialData` (object or getter, such as a Pinia Colada query's `data` ref) and `recordId` props as `useForm`, seeding itself directly for consumers with an async data source who don't need an outer `useForm`/`useFormData` instance. Without `initialData` bound, seeding from `modelValue` is unchanged. Field renaming or type coercion inside an `initialData` getter can use the new `mapFormData` helper (exported alongside `useFormData`).

### `confirm-dialog`

A new `modal-dialog` built for confirm/cancel decisions, such as destructive actions.

### `floating-details`

Now uses a modal sheet on narrow screens, avoiding issues with content flowing off-screen.

### `useFilteredItems`

A new composable for filtering a reactive item list by exact property matches, including nested paths and array-of-values matching.

### `form-file`

A field for selecting one or more files, used via `form-field type="file"` directly, or standalone. Defaults to a single file (`v-model` holds a `File` or `null`); set `multiple` to allow several at once instead (`v-model` then holds a `File[]` or `null`).

### `relative-date`

Output is now capitalised by default (e.g. `Yesterday` instead of `yesterday`). Set the new `capitalise` prop to `false` to restore the previous lower-case output.

### Theming and styling

- A new `--control-*` token layer covers form control borders, surfaces, and selected/invalid states, replacing several hard-coded colour utilities.
- New `--surface-elevated`, `--surface-subtle`, `--surface-sunken`, and `--border-subtle` semantic tokens back floating panels, muted surfaces, and subtle borders consistently across components.
- Native `color-scheme` support was added, so form controls and scrollbars pick up the correct browser-drawn light/dark styling automatically.
- Notification stripes, washes, titles, icons, and badges now use semantic intent tokens instead of hard-coded colours.

### New icons

- `icon-copy`
- `icon-keyboard`

### Fixes

- `data-table` no longer discards boolean cell values
- `useForm` no longer attempts to structurally clone `File`, `Blob`, or `FileList` values when tracking form data or seeding a reset baseline, which broke reference equality and dirty-checking for file fields
- `useFilteredItems` now honours a getter passed as its item source, matching its documented API, instead of only accepting a ref or plain value
- Closing a specific modal from a stack now removes that modal, rather than whichever modal happens to be on top

## 2.5.0 - 2026-07-06

### Breaking changes

- `form-field`'s `validation` prop has been removed. All validation now goes through `form-wrapper`'s `rules` prop, keyed by field name.

```html
<!-- Before: validation declared per field -->
<form-field name="email" :validation="rules.email" />

<!-- After: all rules on form-wrapper, keyed by field name -->
<form-wrapper v-bind="{ rules }">
	<form-field name="email">Email</form-field>
</form-wrapper>
```

```js
const rules = {
	email: [
		{ rule: "required", message: "Enter your email" },
		{ rule: "email", message: "Enter a valid email address" },
	],
};
```

### `useForm`

A new composable for building custom form chrome, or for reducing `form-wrapper` itself to a thin consumer of the same engine. Accepts `initialData` (a plain object, or a ref/getter for an async source such as a Pinia Colada query, seeded once it first resolves) and an optional `mapper` to shape that source into form data, either a mapping function or a declarative `{ fields, fieldTypes }` object.

Returns a `form` object designed to be spread directly onto `form-wrapper`, bundling the `v-model` binding, `rules`, and submit handler into a single prop:

```html
<form-wrapper v-bind="form" />
```

Also returns `isDirty`, reflecting whether the current form values differ from the initial values, and guards against losing unsaved changes automatically by warning on tab close or refresh while the form is dirty. Set `unsavedChangesGuard: false` to turn this off for trivial forms, such as a live search filter. Pair it with the new `installUnsavedChangesGuard(router)` function, called once wherever your app builds its router, to also block in-app navigation while any form on the page is dirty.

An optional `recordId` param reseeds the form from `initialData` whenever it changes to a new value and the form isn't dirty, which is useful when a single form instance is reused across different records, such as a route param controlling which record is loaded.

### `useFormData`

A new composable that initialises form data from an async source, such as a Pinia Colada query's `data` ref, populating the form once that source first resolves. Accepts a mapping function, or a declarative `{ fields, fieldTypes }` object for picking or renaming fields and coercing their types on init.

### `form-wrapper`

Added a `compact` prop that reduces vertical spacing in the form, cascading automatically to `form-layout` and `form-fieldset`.

Added a `fieldTypes` prop, coercing submitted field values (`"nullable-number"` or `"nullable-string"`) before they reach your submit handler.

Required-field indicators now also respond to `required_if` rules evaluated against the live form data, rather than only a static `required` rule.

Gained the same unsaved-changes guard as `useForm` (see above), along with a matching `unsavedChangesGuard` prop, and now exposes `isDirty` for consumers using the plain `v-model` pattern rather than `v-bind="form"`.

Added `onSuccess`, `onError`, and `onSettled` props for submit-lifecycle side effects. `onSuccess(result, formData)` fires once `onSubmit` resolves, `onError(error, formData)` fires on rejection, and `onSettled(result, error, formData)` fires after every attempt. Use these for follow-on actions such as flash messages, closing a modal, or navigating away.

The `status` prop now defaults to `useForm`'s own submit-lifecycle status, so failed submits show an inline error automatically with no setup. Pass a value to override with app-driven state such as a permission error or session expiry, which takes precedence until cleared.

Added a `schema` prop accepting a whole-object Standard Schema (e.g. Zod, Valibot), validated against the full form data alongside `rules`. Both run together and merge into one per-field result, schema errors first, with duplicate messages removed. A whole-object schema can't express cross-field constraints (`same`, `required_if`, `different`, `custom`), so `rules` remains available for those. `useForm` gains a matching `schema` param.

### `modal-dialog-title`

Now has an optional `subtitle` slot to display information below its title.

### `form-fieldset`

A new `titleClasses` prop allows custom classes to be applied to fieldset titles.

A new `layoutClasses` prop allows classes to be applied to the inner `form-layout`.

### `form-checkbox`

The `showOptionalIndicator` prop now defaults to `false`. Unchecked is always a valid state for a checkbox, so the optional indicator was misleading by default. Set `showOptionalIndicator` to `true` to restore the previous behaviour.

### `link-tag`

Fixed icon alignment within link tags.

### `button`

Button content no longer wraps, keeping labels on a single line.

## 2.4.2 - 2026-06-29

### Fixes

- `form-wrapper`: `required` rules now correctly pass down the required prop to individual fields.
- `form-label`: `optional` indicator only shows when a field is inside a `form-wrapper`.

## 2.4.1 — 2026-06-29

### Fixes

- `CHANGELOG.md` is now included in the published npm package.

## 2.4.0

### `display-date`

Now uses date helpers from `@lewishowles/helpers` v1.1.0. The `format` prop accepts a named format string (`"date"`, `"dateTime"`, `"shortDate"`), a Day.js-style token string, or an `Intl.DateTimeFormat` options object. By default, `"date"` is used for date-only inputs and `"dateTime"` for inputs with time information.

Default formatting changed from `toLocaleString` (e.g. `29/03/2025`) to `dateStyle: "medium"` (e.g. `29 Mar 2025`). Date/timestamp/instant inputs now parse to `Temporal.Instant` instead of `Temporal.PlainDateTime`.

### `relative-date`

Now uses date helpers from `@lewishowles/helpers` v1.1.0. Relative dates use `numeric: "auto"` for more natural phrasing (e.g. `yesterday` instead of `1 day ago`, `last month` instead of `1 month ago`). Dates 7–29 days apart now display as weeks (e.g. `2 weeks ago`).

### `form-field`

Added a `required` boolean prop, allowing explicit control over the field's required state. This is also set automatically when a `required` validation rule is present.

Validation entries now support a function shorthand: pass `(value, formData)` directly in the `validation` array. Return `true` for valid, a string for invalid, or `false` for a generic "Invalid" message.

The validation chain is now fully async, making it compatible with Standard Schema validators and async custom rules in a future release. All built-in rules remain synchronous.

When the parent `form-wrapper` has `readonly`, the field automatically passes `readonly` through to its underlying control.

### `form-wrapper`

The `messages` slot has been removed. Use the new `status` prop for success confirmations, permission errors, or session-expiry notices, or the `submit-errors` slot for general submission errors.

Added a `status` prop for form-wide feedback. Accepts `{ type: 'success' | 'error' | 'info', message: string | string[] }` and renders via `alert-message`.

Added `updatePageTitleOnError` (default `true`) and `pageTitleErrorPrefix` (default `"Error:"`) to prefix `document.title` on validation failure. The prefix is removed automatically on a successful submit.

Submission and validation errors now clear on re-submit rather than persisting between attempts.

When only general errors exist (no field-specific errors), focus now moves to the general errors container so screen-reader users always land on visible error content.

Added `:aria-busy="isSubmitting"` on the `<form>` element so assistive technology can detect when a submission is in progress.

Added a `readonly` prop (default `false`) that cascades to all child `form-field` components. Use for review-mode or read-only forms. When `true`, every `form-field` passes `readonly` through to its underlying control.

The validation chain is now fully async, making it compatible with Standard Schema validators and async custom rules in a future release.

Added a `rules` prop for form-level validation. Accepts an object keyed by field name, where each value is an array of rules in the same shape as `form-field`'s `validation`. Rules run against the full form data on submit, making them suitable for cross-field validation (e.g. password confirmation).

### `data-table`

Now only searches data with a defined column, avoiding searches looking into columns like `id`. To search a column without displaying it, set `column_key: { hidden: true }`.

### `styles`

Added a new `.link--ghost` class to the default styles, which mimics surrounding text until hovered or focused.

### `content-card-header`

`header-additional` slot renamed to `additional`.

## 2.3.1

Fixes an issue where package.json `exports` did not match the actual files distributed by the library.

## 2.3.0

### `content-card`

`content-card` has been simplified with companion components. The card itself is now a container that can be built up with:

- `content-card-header`: a header region with optional icon, and additional slots
- `content-card-section`: a bordered body section, which can be stacked as required
- `content-card-columns`: arranges `content-card-section` children as side-by-side columns with a vertical divider
- `content-card-footer`: a footer region

```html
<content-card>
	<content-card-header>Connection health</content-card-header>

	<content-card-section>All sensors reported recently.</content-card-section>

	<content-card-footer class="bg-grey-50">Last checked just now</content-card-footer>
</content-card>
```

Borders are collapsed and rounded at each end regardless of composition.

### CLI

Two new commands are available for working with components from the terminal:

- `snippet` — browse and copy a component example
- `pattern` — browse and copy a multi-component UI pattern

```
npx @lewishowles/components snippet
npx @lewishowles/components pattern
```

Run either command with `--list` to see what's available, or `--help` for usage details.

### CSS theme utilities

New utility classes for the library's design tokens are now generated alongside the theme. Use `surface-*`, `content-*`, and `border-*` classes to reference token colours directly in Tailwind.

### Styling hooks

`data-part` is now applied to more internal elements across the component library, providing additional stable CSS targets. See each component's styling hooks reference for the full list.

### `loading-indicator`

Styling has moved from `loading-spinner` to `loading-indicator`. The spinner now behaves like a regular icon and can be used independently.

### `form-wrapper`

Alert messages now appear above the primary action buttons.

## 2.2.0

### `useFormData()`

A new composable for initialising form data from an async data source, such as the `data` ref from a Pinia Colada query. It populates the form once when the source first becomes available.

```js
import { useFormData } from "@lewishowles/components/composables";

const { isReady, userDetails } = useUser(userId);

const formData = useFormData(userDetails, (details) => ({
	name: details.name,
	email: details.email,
}));
```

Gate the form on `isReady` so fields mount only after data is available:

```html
<form-wrapper v-if="isReady" v-model="formData" @submit="handleSubmit">
	<!-- form fields -->
</form-wrapper>
```

## 2.1.0

### `useNotifications()`

A new composable for managing notifications application-wide. It provides a module-scoped registry shared between all `notification-handler` instances and any component that needs to add or update notifications.

```js
import { useNotifications } from "@lewishowles/components/composables";

const { add, remove, markRead, markAllRead, clear } = useNotifications();

add({
	id: "abc-123",
	type: "warning",
	message: "Your subscription expires in 3 days.",
	onRead: () => api.markRead("abc-123"),
});
```

Each notification can declare `onRead` and `onRemove` callbacks, called automatically when the notification is marked as read or removed, which is useful for syncing state with a backend.

### `notification-handler`

- The `notifications` prop has been removed. Notifications are now managed entirely via `useNotifications()`.
- The `@notifications:read` event has been removed. Use the `onRead` callback on each notification instead.
- All other props, slots, and the `@notifications:reload` event are unchanged.

### Stylesheets

The library now ships its full stylesheets. Import `@lewishowles/components/styles` to get everything — tokens, fonts, buttons, form styles, animations, and component-specific extras:

```css
@import "@lewishowles/components/styles";
```

Each stylesheet is also importable on its own:

```css
@import "@lewishowles/components/styles/theme";
@import "@lewishowles/components/styles/buttons";
```

Available stylesheets: `animation`, `buttons`, `components`, `font`, `form`, `main`, `theme`.

### Copy CLI

A `copy` command copies one or more stylesheets into your project, adding a source header to each file so future upgrades can show what changed.

```
npx @lewishowles/components copy buttons theme
npx @lewishowles/components copy --all
```

A matching `diff` command compares your local copy against the installed version:

```
npx @lewishowles/components diff buttons
```

Run `npx @lewishowles/components copy` with no arguments to see all available sheets.

### `form-wrapper`

- A new `layout-classes` prop allows classes to be passed down to `form-layout`.
- A new `messages` slot marks a place to provide generic form success or error messages, and appears below the primary actions.

### `chart-legend`

A new component that displays a colour-coded legend alongside any chart. Works alongside `useChartConfig` to pair each series entry's colour swatch, label, and optional formatted value. `orientation` controls whether entries flow in a row or column.

```html
<chart-legend v-bind="{ series }" />
```

### `useChartConfig`

A new composable that maps raw segments to a typed series with colours drawn from the library's accessible Okabe-Ito chart palette. Pass the result directly to `donut-chart`, `chart-legend`, or any custom chart.

```js
const { series } = useChartConfig([
	{ label: "North", value: 5 },
	{ label: "South", value: 4 },
]);
```

### `donut-chart`

- A `segments` prop replaces `values`. Each segment carries a `label` (used in the accessible data table) alongside its `value`.
- `values` and `colourful` props have been removed.

### Styling hooks

Components now expose `data-part` on more internal elements, providing additional stable CSS targets without relying on internal class names. See the styling hooks reference for the full list per component.

### New features

- `breadcrumb-item` — A new `link` slot replaces the built-in link, useful for integrating with plugins like `vue-router`.

## 2.0.3

Fixes an issue where CSS wasn't automatically included.

## 2.0.2

Fixes an issue where components used as a string wouldn't be resolved by automatic imports.

## 2.0.1

Fixes an issue that stopped resolvers being able to find fragment components within the library.

## 2.0.0

### Breaking changes

- Components are now coloured through the CSS-variable theming system rather than fixed Tailwind colours. To keep them styled, import the library's source so Tailwind can generate the classes (see Themes, below); to apply your own brand, set the colour scales as the theming guide describes.
- `pill-badge`: the `colour` value `"purple"` is now `"primary"`. Semantic values `danger`, `warning`, `success`, and `info` have also been added.
- `notification-warning` now uses a yellow (warning) palette in place of the previous orange.

### Themes

A new theming system has been implemented! You can now change the colours of components in an easy to maintain way.

Take a look at [`theme.css`](/src/assets/css/theme.css), which is the theme used on the docs website. The simplest way to get started is to copy this into your own project and update colours as desired.

To wire the components into your build, import the library's source once so Tailwind (version 4) can generate the classes they use:

```css
@import "@lewishowles/components/source";
```

The theming guide in the docs covers the full token reference, the stylesheets you can start from, and dark mode.

### Tree-shakeable imports

Components can now be imported only when used. The package ships static named exports and is marked side-effect free, so a bundler can drop the components a project doesn't use. A resolver for [`unplugin-vue-components`](https://github.com/unplugin/unplugin-vue-components) is published at `@lewishowles/components/resolver`, giving automatic imports by tag with no import lines. The global Vue plugin remains available. The getting-started guide covers all three options, along with overriding components.

### `extendComponent`

A new `extendComponent` utility has been added. This allows intercepting a component before using it in a project. For example, you can provide different defaults, or global slot content, such as translations.

### Flash messages

A new `useFlashMessages` composable allows messages to registered for display, while a new `flash-messages` component can display messages. Messages, and the `flash-messages` component, can also be namespaced to only show relevant messages.

### Form wrapper

- A new `fieldErrors` prop allows error messages to be passed directly to fields, and displayed in the same way validation errors are, including linked `error-summary`.
- A new `submitErrorsCallback` prop fires when an error is returned, allowing any field-specific errors to be extracted from the rejected Promise called by the form's submit method.

### New components

- A new `combo-box` component provides a ready-to-use implementation of the combobox pattern, and wraps `use-combobox`, with custom result display, much like `searchable-list`.

## 1.12.0

In this version, many components that had `*Classes` props have been updated to allow classes to be provided and merged, without overriding untouched base classes.

### New features

- `image-tag`: Now shows the fallback if no `src` is provided, as well as if the image fails to load.
- `app-pagination`: A new `itemsPerPage` prop allows changing the number of items to show per page.
- `star-rating`: A new `max` prop allows setting the maximum rating value.
- `loading-indicator`: A new `spinnerClasses` prop allows classes to be applied to the loading spinner.
- `content-card`: A new `footerClasses` prop allows classes to be applied to a card footer.

## 1.11.0

### New composable

`use-combobox`: A new composable has been added to provide the plumbing and accessibility required to implement a `combobox` pattern.

### New features

- `form-field`: `inputAttributes` can now be passed to the underlying input.

## 1.10.0

A number of components now provide more information to their slots, allowing us to create a more custom experience.

### New features

- `breadcrumb-item` - A new `current` prop marks the current page.
- `form-actions` - A new `label` slot allows a set of actions to have a unique accessible label.
- `form-wrapper` - A new `actions-label` slot allows a set of actions to have a unique accessible label.
- `link-tag` - A new `external-suffix` slot allows for custom external text when a link is `external`.
- `progress-bar`
  - A new `variant` prop allows using as either a progress bar or a `meter`.
  - Now allows passing `null` as the `current` value to show an indeterminate progress bar.
- `data-table`
  - New `search-introduction` and `search-help` slots allow passing introduction and help content to the search field.
  - `columns` configuration now includes `searchableContentCallback`, to allow the "searchable" content for each column to be customised.
  - `columns` configuration now includes `sortableContentCallback`, to allow the "sortable" content for each column to be customised.
  - `columns` configuration now includes `searchCallback`, to allow the search behaviour of each column to be customised.
- `form-input` A new `suggestions` prop allows the use of a `datalist`.

## 1.9.0

Further components have been updated with better accessibility, especially around text announcements.

### New components

- [`spark-bar`](/src/components/chart/spark-bar/spark-bar.md) Display an accessible spark bar based on a given `min`, `max`, and `current`, with options to show a label or the current value.
- [`relative-date`](/src/components/content/relative-date/relative-date.md) Display a date relative to now or an optional comparison date (e.g. 30 seconds ago).
- [`content-card`](/src/components/content/content-card/content-card.md) Display content in a standardised bordered card layout.

### New features

- `none-found` - New `titleClasses` prop gives better customisation of the display of `none-found`.
- `copy-content` - Now properly announces its status to screen readers
- `accordion-panel` - Now exposes more slot props to triggers and content areas.
- `searchable-list` - A new `search` prop allows searching custom content for each item.
- `searchable-list` - Now provides the current search term via `v-model`, allowing the parent to control search terms.

## 1.8.0

### New features

- `ui-button` - New `disabled` prop for disabled (but still accessible) buttons.
- `ui-button` - New `pressed` prop allows for toggle buttons.
- `ui-button` - New `loadingAuto` prop allows a `reactive` button to automatically detect a promise on its click handler, and react accordingly.
- `form-wrapper` - The form's submit button should now automatically react and reset based on the `async` submit handler on the form.
- `form-wrapper` - A new `resetSubmitButton` method has been added to manually reset the submit button.
- `dropdown-menu` - Greatly improved accessibility, now supporting full keyboard navigation.
- `summary-details` - Add new `autofocus` option to allow the first focusable element inside to receive focus automatically.
- `summary-details` - Now automatically opens if the browser's search function finds matching content within.
- `summary-details` - New `toggletip` option announces content automatically; useful for "info" tooltips, for example.
- `accordion-group` - Now has a "close all panels" button, as well as an "open all panels".
- `accordion-group` - Will now open panels if the browser's search function finds matching content within.
- `floating-details` - New `placement` option allows floating the details above or below the trigger.
- `tab-item` - Now provides `isActive` slot prop to the `label` and `default` slots.
- `tab-item` - Can now be activated via the exposed `select` function.

### Fixes

- A number of accessibility improvements have been made, particularly around announcing progress to screen readers.
- `notification-*` - Fixes an issue that prevented dates from showing correctly.

## 1.7.0

### New icons

- `icon-arrow-first`
- `icon-arrow-last`
- `icon-car`
- `icon-cctv-camera`
- `icon-chat`
- `icon-dashboard`
- `icon-exit`
- `icon-help`
- `icon-home`
- `icon-padlock-unlocked`
- `icon-parking`
- `icon-percent`
- `icon-search`
- `icon-sidebar`
- `icon-users`

### New features

- `form-wrapper` - New `error` slot for general form errors, such as API responses.

## 1.6.0

### New components

- [`content-divider`](/src/components/content/content-divider/content-divider.md) - a standardised divider, with optional custom tag.
- [`loading-spinner`](/src/components/content/loading-spinner/loading-spinner.md) - used primarily as part of `loading-indicator`, `loading-spinner` has been split off into an independent component.

### New icons

- `icon-location`
- `icon-map`
- `icon-rss`
- `icon-wave`

A number of other icons have also been updated to give them a more modern appearance.

### New features

- `form-select` - New `labelKey` and `valueKey` options have been added, allowing a label and value to be extracted from any list of objects provided to `options`.
- `form-radio-button-group` - New `labelKey` and `valueKey` options have been added, allowing a label and value to be extracted from any list of objects provided to `options`.
- `form-checkbox-group` - New `labelKey` and `valueKey` options have been added, allowing a label and value to be extracted from any list of objects provided to `options`.

### Updates

`skeleton-loader` - Renamed to `loading-skeleton` to better align with `loading-indicator`.

## 1.5.1

### Fixes

- `dropdown-menu` - Fixes an issue where dropdown menu content wouldn't have an appropriate border in light mode.
- `data-table` - Fixes an issue where headings weren't properly left-aligned by default.
- `radio-button-group` and `checkbox-group` - Expand the clickable area for radio and checkbox labels.
- `form-field`, `form-input`, `form-textarea`, `form-select`, `form-checkbox-group`, `form-radio-button-group` - Correctly include a provided introduction when building `aria-describedby`.

## 1.5.0

### New companion components

- [`modal-dialog-title`](/src/components/messaging/modal-dialog-title/modal-dialog-title.md) - used primarily with dialogs created for use with `useModalDialog`, displays a standardised dialog title.
- [`modal-dialog-actions`](/src/components/messaging/modal-dialog-actions/modal-dialog-actions.md) - used primarily with dialogs created for use with `useModalDialog`, displays a standardised set of actions to be taken within a dialog.

## 1.4.0

### New icons

- `icon-cog`
- `icon-share`
- `icon-star`

### Fixes

- Composables can now be imported from the library, such as `import { useModalDialog } from "@lewishowles/components";`.
- Fix an issue that stopped the option to mark `summary-details` and `dropdown-menu` as `open` by default from working.

## 1.3.0

### New components

- [`none-found`](/src/components/content/none-found/none-found.md) - display a "none found" message, particularly useful when displaying lists of results that may be empty, or become empty after a user's search.
- [`step-indicator`](/src/components/messaging/step-indicator/step-indicator.md) - display the user's current step name, along with their progress through a whole.

## 1.2.0

### Updates

- `ui-button`: Added new `react` exposed method to trigger the reactive state on a button, allowing the user to see working feedback if another action has triggered the button's usual workflow.

## 1.1.0

### New composable

- `useModalDialog` - simplify the process of managing and displaying multiple modals. Used in conjunction with `ModalController`.

### New components

- [`modal-controller`](/src/components/messaging/modal-controller/modal-controller.md) - used in conjunction with `useModalDialog`, displays the most recently added modal.
- [`base-modal`](/src/components/messaging/base-modal/base-modal.md) - contains the basic functionality of showing a modal dialog.

### New icons

- `icon-hamburger`

### Updates

- `summary-details`: A new `iconOnly` prop has been added. Whether to only include a summary icon, hiding any provided text. When used, text should still be provided to assist screen reader users.the summary.
- `floating-details`: A new `iconOnly` prop has been added. "Whether to only include a summary icon, hiding any provided text. When used, text should still be provided to assist screen reader users.the summary.""
- `floating-details`: A new `detailsAdditionalClasses` prop has been added. "Any classes to add to specify the details content's size. This is separate to details classes so that the appearance can be consistent even if the size is not."
- `tab-group`: Tabs now overflow in a single line, with indicators to show the direction(s) of overflow. This is particularly useful on small screens where tabs often cannot fit on a single line. To remove this functionality and show wrapped tabs instead, there is a new `wrap` prop.
- `tab-group`: Added a new `wrap` (default: `false`) prop to control where tabs overflow or wrap when they cannot fit on a single line.

### Fixes

- `ui-button`: Should now properly centre align its contents when the button is larger than that content.

## 1.0.0

This version introduces a new documentation site to demonstrate each component and allow you to quickly copy the relevant code, as well as new components that especially support that site.

### New components

- [`copy-content`](/src/components/interaction/copy-content/copy-content.md)
- [`floating-details`](/src/components/content/floating-details/floating-details.md)

### New icons

- `icon-bin`
- `icon-clipboard`
- `icon-code`
- `icon-github`
- `icon-megaphone`
- `icon-object`
- `icon-pencil`
- `icon-slot`

### Updates

- `tab-group`: Icons can now be added to tabs via the `icon` prop on a `tab-item`.
- `tab-group`: When the URL contains a fragment, if that fragment is contained within a tab, it will activate itself.
- `tab-group`: A new `rememberSelection` prop allows an active tab to be reinstated on page reload.
- `form-button-group`: Added new `introduction` slot.
- `form-date`: Added new `introduction` slot.
- `form-input`: Added new `introduction` slot.
- `form-select`: Added new `introduction` slot.
- `form-textarea`: Added new `introduction` slot.
- `link-tag`: Added new `icon-only` prop, to match `ui-button`.

## 0.22.0 - 2025-04-18

### New components

- [`display-date`](/src/components/content/display-date/display-date.md)
- [`form-checkbox-group`](/src/components/form/form-checkbox-group/form-checkbox-group.md)
- [`notification-handler`](/src/components/content/notification-handler/notification-handler.md)
- [`star-rating`](/src/components/interaction/star-rating/star-rating.md)

### Updates

- `form-radio-group`: Renamed from `radio-group` to improve consistency with other form fields.

## 0.21.0 2025-02-25

### New components

- [`user-avatars`](/src/components/display/user-avatars/user-avatars.md)
- [`form-date`](/src/components/form/form-date/form-date.md)

### Updates

- `image-tag`: Now emits an `error` event when an image fails to load.
- `field-wrapper`: Now has a new `tag` prop, which enables the primary tag to be changed.

## 0.20.1 - 2025-02-04

### Fixes

- `form-textarea` - Fix an issue where `inputAttributes` expected a string, not an object.

## 0.20.0 - 2025-02-04

### Updates

- [Internal] - Update Tailwind to v4. This won't affect projects that use this package, as CSS is only used internally for testing.

### Fixes

- Better handle scenarios where a form-field is used without a form-wrapper, especially in testing.
- Remove a warning that could be triggered when using `form-checkbox` in a loop.

## 0.19.0 - 2025-01-29

### New components

- [`form-fieldset`](/src/components/form/form-fieldset/form-fieldset.md)
- [`data-table`](/src/components/content/data-table/data-table.md)
- Added a new `dropdown-menu-title` component for [`dropdown-menu`](/src/components/interaction/dropdown-menu/dropdown-menu.md).

### Updates

- `ui-button`: The new property `iconOnly` creates a button with only an icon.
- `app-pagination`: Now shows the current items being displayed (e.g. 1-10 of 20).

### New icons

- `icon-eye`

## 0.18.0 - 2024-12-19

### New components

- [`accordion-group`](/src/components/content/accordion-group/accordion-group.md)

## 0.17.0 - 2024-12-13

### New components

- [`breadcrumb-list`](/src/components/navigation/breadcrumb-list/breadcrumb-list.md)
- [`app-pagination`](/src/components/navigation/app-pagination/app-pagination.md)
- [`modal-dialog`](/src/components/messaging/modal-dialog/modal-dialog.md)

## 0.16.1 - 2024-11-15

### Updates

- `form-label`: No longer automatically adds "(optional)" text, as it applied in too many circumstances by default.

## 0.16.0 - 2024-11-15

### New components

- [`dropdown-menu`](/src/components/interaction/dropdown-menu/dropdown-menu.md):

### Updates

- `summary-details`: Now provides `open` and `closed` events when its status updates.
- `summary-details`: Now provides `openDetails` and `closeDetails` methods to programmatically control the details display.

## 0.15.0 - 2024-11-13

### New components

- [`form-wrapper`](/src/components/form/form-wrapper/form-wrapper.md): Create an accessible form with validation.
- [`form-field`](/src/components/form/form-field/form-field.md): Display a form field for a form, with built-in communication with `form-wrapper`.

## 0.14.0 - 2024-11-02

### New components

- [`tab-group`](/src/components/interaction/tab-group/tab-group.md): Displays accessible tabbed content.

## 0.13.0 - 2024-10-28

### New components

- [`searchable-list`](/src/components/data/searchable-list/searchable-list.md): Allows the properties of a list of objects to be searched, with a display template for the results.
- [`form-checkbox`](/src/components/form/form-checkbox/form-checkbox.md): A checkbox with extra options.

## 0.12.1 - 2024-10-23

### Fixes

- `skeleton-loader`: Better support non-grey background colours in dark mode.
- `progress-bar`: Better support non-grey background colours in dark mode.
- `pill-badge`: Better support non-grey background colours in dark mode.

## 0.12.0 - 2024-10-21

### New components

- [`skeleton-loader`](/src/components/interaction/skeleton-loader/skeleton-loader.md): Build a skeleton loading indicator.

## 0.11.0 - 2024-10-19

### New components

- [`alert-message`](/src/components/messaging/alert-message/alert-message.md): Display an alert message to the user.

## 0.10.0 - 2024-10-18

### New components

- [`progress-bar`](/src/components/chart/progress-bar/progress-bar.md) Display an accessible progress bar based on a given `min`, `max`, and `current`, with options to show a label or the current value.

## 0.9.2 - 2024-10-06

- `link-tag`: Fix an issue where icon spacing would become disproportionate based on font size
- `form-error`: Fix styling issues present in dark mode

## 0.9.1 - 2024-09-11

### Fixes

- `form-radio-group`: `inline` now only takes effect within containers that are at least 320px wide.

## 0.9.0 - 2024-09-07

### Dark mode

The following components now support dark mode.

- `pill-badge`
- `loading-indicator`
- `donut-chart`

### New features

- `form-input`: A new `triggerFocus` method is exposed to allow focusing the underlying input.
- `donut-chart`: A new `colourful` mode uses the brighter set of chart colours. Use with caution.
- `loading-indicator`: A new `large` prop allows for showing a larger indicator.

### Changes

- `form-input`: Styling is now controlled by `form-input` and `form-input--error` classes.
- `form-radio-group`: Styling of radio buttons is now controlled by a `form-radio` class.

### Fixes

- `ui-button`: Icons are now correctly made invisible when a button is "reacting".
- `icon-clock`: Removed inadvertent built-in colour.

## 0.8.0 - 2024-08-30

### New components

- [`loading-indicator`](/src/components/interaction/loading-indicator/loading-indicator.md) - A simple indicator to represent loading data.

## 0.7.0 - 2024-08-28

### New features

- `summary-details`: A new `detailsClasses` prop has been added to allow greater control of the appearance of the details content.

## 0.6.0 - 2024-08-27

### New features

- `summary-details`: Pressing escape while details are open now closes those details and, if focus is within the component, moves focus to the summary. This can be controlled by the new prop `closeWithEscape` (default: true).
- `summary-details`: Clicking outside of the component can now close the details. This can be controlled by the new prop `closeWithClickOutside` (default: false).

### Changes

- `ui-button`: No longer automatically justifies content, which makes it easier to use buttons in a wider variety of scenarios. Buttons that are designed to be full width can still be centred by adding the `justify-center` class.

### Fixes

- `ui-button`: A new `iconClasses` prop has been added to supply classes directly to the icon(s). If a `size-` class is provided, the conflicting default size class is not added.
- `summary-details`: When applying `absolute` as a class to a floating `summary-details`, it no longer adds a conflicting `relative` class.

## 0.5.0 - 2024-08-24

### New components

- [`summary-details`](/src/components/interaction/summary-details/summary-details.md) - A simple way to have toggled content.

## 0.4.0 - 2024-08-18

### New icons

- `icon-check`
- `icon-clock`
- `icon-cross`
- `icon-danger`
- `icon-lightbulb`

## 0.3.0 - 2024-08-18

### New icons

- `icon-check-circled`
- `icon-download`
- `icon-external`
- `icon-film`
- `icon-laptop`
- `icon-moon`
- `icon-reload`
- `icon-sun`

## 0.2.1 - 2024-08-18

Fix an issue with mismatching export names.

## 0.2.0 - 2024-08-18

### New components

- [`link-tag`](/src/components/interaction/link-tag/link-tag.md) - A link tag for internal or external links.
- [`form-input`](/src/components/form/form-input/form-input.md) - A text input with extra options.
- [`form-radio-group`](/src/components/form/form-radio-group/form-radio-group.md) - A group of radio buttons generated from a list of options.
- [`button-group`](/src/components/form/button-group/button-group.md) - A group of buttons generated from a list of options. An extension of `form-radio-group` with different styling.
- [`conditional-wrapper`](/src/components/general/conditional-wrapper/conditional-wrapper.md) - A convenience component to conditionally wrap (or not) content with an element.
- [`form-layout`](/src/components/form/form-layout/form-layout.md) - A convenience component to help with basic arrangement of form fields.
- [`form-actions`](/src/components/form/form-actions/form-actions.md) - A convenience component to help with basic arrangement of form actions.
- [`donut-chart`](/src/components/chart/donut-chart/donut-chart.md) - Generate a donut chart from a list of values.
- [`pill-badge`](/src/components/messaging/pill-badge/pill-badge.md) - Show information in a small pill, great for statuses.

### New icons

- `icon-arrow-down`
- `icon-arrow-left`
- `icon-arrow-right`
- `icon-arrow-up`
- `icon-danger`
- `icon-email`
- `icon-external`
- `icon-plus`
- `icon-user`

## 0.1.0 - 2024-08-13

### New components

- [`ui-button`](/src/components/interaction/ui-button/ui-button.md)`- create buttons with optional icons, and optional`reactive` mode.

### New icons

- `icon-loading`
- `icon-chevron-up`
- `icon-chevron-right`
- `icon-chevron-down`
- `icon-chevron-left`
