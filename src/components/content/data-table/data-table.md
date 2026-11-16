# `data-table`

`data-table` can display complex data with minimal effort. From hiding columns to controlling their order, managing data is simple and means that the minimum amount of data manipulation needs to be done beforehand.

When it comes to whether to format data before passing it to the table, versus formatting it using cell templates, the latter is recommended. If the data is passed to the table in a more raw form, it may be easier for a table to be sortable out of the box (for example, with integers versus formatted currency strings). You then have ultimate control over formatting for each cell, in a way that's more flexible than passing pre-formatted data through.

## Selection

Set `enableSelection` and bind `v-model` to control the selected raw rows. Initial and later model values are matched through the `rowKey` path, and checkbox changes are written back to the model. Client mode drops model entries that do not match the current data. Server mode preserves valid keyed entries that are outside the current page because their absence cannot be confirmed.

## Server mode

Set `mode="server"` and bind `v-model:state` when the data comes from a server. The consumer owns fetching and adapting the raw response into the current page of table rows. The state model contains `page`, `itemsPerPage`, `sort`, and `filters`, while `totalRows`, `loading`, and `error` describe the current request. The table does not fetch, filter, sort, or slice server data locally. When selection is enabled, each raw row needs a stable value at the `rowKey` path so selected rows can be restored across page windows.

Server sort state is `{ column, direction, field }`. `column` is the key of the displayed column, which its heading, cells, slots and sort controls use. `field` is the value to send to the server: the column's `sortSource` string path, or the column key when `sortSource` is missing or a callback. For example, a `team` column with `sortSource: "team.name"` keeps its `team` slots and sends `team.name` as the sort field. External state only needs `column` and `direction`, and the table fills in or corrects `field` from the column. While `enableSort` is on, a table whose initial sort has no `field`, or an outdated one, emits `update:state` once on mount to correct it, so an app that fetches on every state change makes one extra request. With sorting disabled, the table doesn't write sort state, and it fills in `field` when sorting is turned on.

## Narrow cards

Use the `row-card` slot to replace the contents of each narrow card with an app-style row. The table keeps the card container, padding, border, and selection checkbox. When selection is enabled, the checkbox sits in its own column at the start of the card, beside the content. The slot receives `row` (the raw row) and `rowNumber` (its 1-based position). At wide widths, the table shows its usual column cells instead, so provide a column link if wide rows also need a way to open their view.

Set `rowLink` to a function that receives the raw row and returns a URL string or a Vue Router location. A string renders an anchor; a router location renders `RouterLink`. Register `RouterLink` in the app before returning router locations. Without it, Vue gives its standard unresolved-component warning and the row stays unlinked. Return a falsy value to leave an individual row unlinked. The link covers the whole narrow card, on both default and custom cards, but does not appear at wide widths. Other links, buttons, and the table's selection checkbox remain separate controls. With the `row-card` slot or a last actions column, the row link comes after the card's content and controls in keyboard order. Otherwise, controls in cells after the link's cell come after it; see Actions column for where the link goes.

The link's accessible name is the primary column's content, or `View row N` when there is no primary column. Use `row-link-label` to provide a more useful name. It receives the same `row` and `rowNumber` props as `row-card`.

The row link stretches an invisible layer over the whole card, and the table lifts buttons, links and other controls above that layer so they stay clickable. A wrapper with its own stacking context, such as one with `isolation`, a transform, opacity below 1, or a `z-index` of 0 or less, keeps its controls under the layer, so tapping them opens the row instead. Keep controls in a linked card outside such wrappers. Card-variant checkbox and radio options create that kind of wrapper themselves, so they can't be used inside a linked card.

## Slots

### `table-title`

Any title to display with this table.

### `table-introduction`

Any introduction to display with this table.

### `caption`

An optional visible caption to display above the table. When the table overflows its container, this caption is also used to label the scrollable region for assistive technology. If no caption is provided, use `overflowLabel` to label the scrollable region.

### `search-label`

The label to use for the search box.

### `reset-search-label`

- default: "Reset search"

The label to use for the "Reset search" button.

### `post-search`

A slot to allow adding content to the table's title bar, after the search box.

### `pre-configuration`

A slot to allow adding content to the table's title bar, before configuration controls.

### `sorted-hint`

- default: "Sorted by {sortedColumn} ascending/descending"

A screen-reader-only hint rendered inside the caption area, announcing which column the table is currently sorted by. Only rendered when a column is sorted.

| Slot prop      | Type    | Description                                     |
| -------------- | ------- | ----------------------------------------------- |
| `sortedColumn` | string  | The label of the column currently being sorted. |
| `ascending`    | boolean | Whether the column is sorted ascending.         |

### `no-data-message`

- default: "No data to display."

The message to display in place of the table when no data could be found. Search, custom toolbar controls, and configuration remain available above the message when enabled.

### `loading-label`

- default: "Loading data"

The accessible label shown while server data is loading.

### `error`

The content shown when server data fails to load. The `error` slot receives the current `error` value.

### `no-results-message`

- default: "No results could be found for term &lt;span class="font-bold"&gt;"{{ searchQuery }}"&lt;/span&gt;."

The message to display when no data could be found for the current search term.

| Slot prop     | Type     | Description                            |
| ------------- | -------- | -------------------------------------- |
| `searchQuery` | `string` | The current search query in the table. |

### Actions column

Use the `#actions` slot to render row actions. The slot receives `cell` and `row` props, like the other column slots.

When `#actions` has content and `columns` does not contain an `actions` key, the table appends an actions column after the configured columns. The injected column is visible, non-sortable, narrow (`w-px`), and has a visually hidden `Actions` heading. No `columns` configuration is needed.

Use `#actions_heading` to replace the injected heading with different text or an icon. The supplied heading content is rendered visibly.

Adding an `actions` key to `columns` opts out of automatic injection. The configured column behaves like any other column and its fallback heading is visible. To hide the heading, provide an `#actions_heading` slot containing `<span class="sr-only">Actions</span>`, matching the injected column's default. To place the actions column anywhere other than last, configure `columns.actions` explicitly.

With `rowLink`, keep the actions column last. The narrow card link sits in its actions cell, and the wide row's view action belongs in the last column. If there is no actions cell, the link sits in the first non-primary cell, or the row header when that is the only visible column. A custom `row-card` uses its own cell instead.

### `<columnName>_heading`

- default: The heading provided within `configuration`, or the column key.

Provides the ability to override the label for a particular column, by its key from the original data. The slot receives that column's key and current label.

| Slot prop | Type   | Description                                                                  |
| --------- | ------ | ---------------------------------------------------------------------------- |
| `key`     | string | The key for this column, as determined by the original data provided.        |
| `label`   | string | The current label for the column, as determined by any column configuration. |

### `<columnName>`

- default: The cell content as text.

Provides the ability to override the display for a particular column, by its key from the original data. Provided to the slot are the content of the cell itself, as well as the rest of its row, allowing cells to be combined where necessary.

| Slot prop | Type   | Description                                              |
| --------- | ------ | -------------------------------------------------------- |
| `cell`    | string | The original content of the cell, as provided in `data`. |
| `row`     | object | The content of the entire row that the cell belongs to.  |

### `select-all-rows-label`

- default: "Select all rows"

The label for the "select" checkbox that represents all rows. It is visible above the cards and hidden in the table header.

### `select-row-label`

- default: "Select row"

The hidden label for each "select" checkbox, used when `enableSelection` is true.

| Slot prop   | Type   | Description                                  |
| ----------- | ------ | -------------------------------------------- |
| `row`       | object | The data for the current row.                |
| `rowNumber` | number | The 1-based position of the row in the list. |

### `row-card`

Replace each narrow card's content. The table still provides the card container, and the row checkbox sits in its own column at the start of the card. Wide rows keep their usual column cells.

| Slot prop   | Type   | Description                                  |
| ----------- | ------ | -------------------------------------------- |
| `row`       | object | The raw data for the current row.            |
| `rowNumber` | number | The 1-based position of the row in the list. |

### `row-link-label`

Override the narrow card link's accessible name. By default, the link uses the primary column's content, or `View row N` when there is no primary column.

| Slot prop   | Type   | Description                                  |
| ----------- | ------ | -------------------------------------------- |
| `row`       | object | The raw data for the current row.            |
| `rowNumber` | number | The 1-based position of the row in the list. |

### `configure-label`

- default: "Configure"

The label for the "Configure" dropdown, including display options and column visibility.

### `display-options-label`

- default: "Display options"

The label for the "Display" options in the configure dropdown.

### `display-option-compact-label`

- default: "Compact"

The label for the "Compact" display option.

### `display-option-standard-label`

- default: "Standard"

The label for the "Standard" display option.

### `display-option-relaxed-label`

- default: "Relaxed"

The label for the "Relaxed" display option.

### `column-visibility-label`

- default: "Columns"

The label for the "Columns" options in the configure dropdown.

### `sort-instruction`

- default (unsorted): "(sortable: activate to sort ascending)"
- default (ascending): "(sorted ascending: activate to sort descending)"
- default (descending): "(sorted descending: activate to sort ascending)"

A screen-reader-only instruction inside each sortable column's heading button, describing the column's current sort state and what activating it will do. Included only for sortable columns.

| Slot prop   | Type             | Description                                                                    |
| ----------- | ---------------- | ------------------------------------------------------------------------------ |
| `label`     | string           | The label of the column.                                                       |
| `sorted`    | boolean          | Whether this is the column the table is currently sorted by.                   |
| `direction` | string \| `null` | The sort direction (`"ascending"` or `"descending"`), or `null` when unsorted. |

### `sort-by-label`

- default: "Sort by"

The label for the sort select above narrow cards. The select lists sortable columns only. Before a column is chosen, it also shows an empty option with this label.

### `sort-direction-label`

- default: "Sort direction:"

The screen-reader-only prefix for the card sort direction button. The button appears after a column is chosen, so its name reads, for example, "Sort direction: Ascending".

### `sort-ascending-label`

- default: "Ascending"

The label on the card sort direction button while the active column is sorted ascending.

### `sort-descending-label`

- default: "Descending"

The label on the card sort direction button while the active column is sorted descending.

### `sort-status`

- default: "Sorted by {column} ascending/descending"

The screen-reader-only announcement made when the table is sorted. Rendered inside a `role="status"` live region.

| Slot prop   | Type    | Description                                     |
| ----------- | ------- | ----------------------------------------------- |
| `column`    | string  | The label of the column currently being sorted. |
| `ascending` | boolean | Whether the column is sorted ascending.         |

### `search-status`

- default: "Showing {count} result(s) for "{query}"" / "No results for "{query}""

The screen-reader-only announcement made when the search results change. Rendered inside a `role="status"` live region.

| Slot prop | Type   | Description                  |
| --------- | ------ | ---------------------------- |
| `count`   | number | The number of results found. |
| `query`   | string | The current search query.    |

### `selection-status`

- default: "{selectedCount} of {total} rows selected" / "All {total} rows selected" / "All rows deselected"

The screen-reader-only announcement made when the row selection changes. Only active when `enableSelection` is enabled. Rendered inside a `role="status"` live region.

| Slot prop       | Type    | Description                                        |
| --------------- | ------- | -------------------------------------------------- |
| `selectedCount` | number  | The number of rows currently selected.             |
| `total`         | number  | The total number of rows available for selection.  |
| `allSelected`   | boolean | Whether all available rows are currently selected. |

### `selected-row-count-label`

- default: "${selectedCount} rows selected"

The label for the number of rows currently selected. This is only shown if `enableSelection` is enabled.

| Slot prop       | Type   | Description                           |
| --------------- | ------ | ------------------------------------- |
| `selectedCount` | string | The count of rows currently selected. |

### `page-number-label`

The label for each individual page number button in the pagination controls.

| Slot prop | Type   | Description      |
| --------- | ------ | ---------------- |
| `page`    | number | The page number. |

### `next-page-label`

The label for the "next page" button in the pagination controls.

### `showing-items-label`

- default: `Showing {{ first }}&ndash;{{ last }} of {{ total }} items`

A display of the current items being shown, giving the user an indication of where they are in the list.

| Slot prop | Type   | Description                            |
| --------- | ------ | -------------------------------------- |
| `first`   | number | The first item being displayed.        |
| `last`    | number | The last item being displayed.         |
| `count`   | number | The total number of items in the list. |

## Props

### `data`

- type: `array`
- default: `[]`

An array of objects containing the data to display in the table. Each object represents a single row, containing a key for each column of the table, which itself contains the content for that column.

### `columns`

- type: `object`
- default: `{}`

Any additional configuration for columns. **Note:** Any column without configuration will not be displayed. This is to make it easier to hide unnecessary columns, and to help enforce proper labelling of column data.

#### Available configuration keys

| Key                         | Type                 | Default | Description                                                                                                                                                                                                                   |
| --------------------------- | -------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `label`                     | `string`             | `""`    | The label to display in the column header.                                                                                                                                                                                    |
| `source`                    | `string \| function` | `null`  | A property path or callback that receives the raw row and returns the cell content. Defaults to the column key.                                                                                                               |
| `hidden`                    | `boolean`            | `false` | Whether this column is hidden, allowing hidden columns to be more explicitly defined where helpful.                                                                                                                           |
| `searchable`                | `boolean`            | `true`  | Whether this column is included in searches. If false, search will ignore this column entirely.                                                                                                                               |
| `searchSource`              | `string \| function` | `null`  | A property path or callback that receives the raw row and returns client-search content. Defaults to `source`. Ignored in server mode.                                                                                        |
| `searchCallback`            | `function`           | `null`  | A custom search matcher to apply when searching this column. Given the `searchQuery`, `columnKey`, `cell` and `row`, returns `true` for a matching search.                                                                    |
| `searchableContentCallback` | `function`           | `null`  | Provides custom searchable content for this column. Given the `columnKey` and `rowData`, returns a string to use instead of the cell content. It remains supported alongside `searchSource`.                                  |
| `sortable`                  | `boolean`            | `true`  | Whether this column can be sorted.                                                                                                                                                                                            |
| `sortSource`                | `string \| function` | `null`  | A property path, or a callback that receives the raw row and returns client-sort content. Defaults to `source` in client mode. In server mode, a string sets the sort field; a callback or missing value uses the column key. |
| `sortableContentCallback`   | `function`           | `null`  | Provides custom sortable content for this column. Given the `columnKey` and `rowData`, returns a string to use instead of the cell content. It remains supported alongside `sortSource`.                                      |
| `align`                     | `string`             | `left`  | The alignment of the column. Anything but "right" will be treated as "left".                                                                                                                                                  |
| `primary`                   | `boolean`            | `false` | Whether this is the primary column. Primary cells render as `<th scope="row">` rather than `<td>`, which helps screen readers associate row headers with their data.                                                          |
| `headingClasses`            | `Vue class binding`  | `""`    | Classes to apply only to this column's heading.                                                                                                                                                                               |
| `cellClasses`               | `Vue class binding`  | `""`    | Classes to apply only to this column's cells. Cell content sits inside the `field-value` wrapper, so flex or grid classes on the cell lay out that wrapper rather than the content directly.                                  |
| `columnClasses`             | `Vue class binding`  | `""`    | Classes to apply to both this column's heading and cells.                                                                                                                                                                     |
| `tabularNums`               | `boolean`            | `true`  | Applies tabular number formatting (`tabular-nums`) to cells in this column so digits align vertically. Set to `false` to let digits keep their natural widths.                                                                |

Each heading and cell has a default `min-w-32`, preventing cells from getting too small and allowing a narrow table to scroll. Conflicting column classes replace the heading or cell defaults. Use `columnClasses` for both, or `headingClasses` and `cellClasses` for one part. Primary cells keep their stronger colour and weight over the table-level `cellClasses`; a column's own `columnClasses` or `cellClasses` can replace them.

### `mode`

- type: `"client" | "server"`
- default: `"client"`

Use `"client"` for the default local filtering, sorting, and pagination. Use `"server"` when `data` contains only the already-adapted current page and the consumer controls requests through `v-model:state`.

### `narrowLayout`

- type: `"cards" | "scroll"`
- default: `"cards"`

Rows appear as cards when the table itself is narrow. Set `narrowLayout="scroll"` when comparing values across columns matters more than reading each row as a card. The table then keeps its column headers and scrolls horizontally at narrow widths. Give an overflowing table a `caption` or `overflowLabel` so its scroll region has an accessible name.

### `state`

- type: `object`

The controlled server state, required in server mode. It contains `page`, `itemsPerPage`, `sort` (`{ column, direction, field }` or `null`), and a `filters` object. `column` identifies the displayed column, while `field` identifies the server sort field. External sort state only needs `column` and `direction`; the table derives `field`. `itemsPerPage` controls pagination counts and range labels. Fetching remains the consumer's responsibility.

### `totalRows`

- type: `number`

The total number of rows available from the server. Required in server mode and used for counts and pagination.

### `loading`

- type: `boolean`

Whether server data is loading. Required in server mode.

### `error`

- type: `string | Error | null`

The current server loading error, or `null` when there is no error. Required in server mode.

### `rowLink`

- type: `function`
- default: `null`

Return a URL string, a Vue Router location, or a falsy value for each raw row. Links cover narrow cards only. See [Narrow cards](#narrow-cards) for link naming, keyboard order, and nested-control guidance.

### `rowKey`

- type: `string`
- default: `"id"`

The raw row property used to match controlled selection. In server mode, this identity also preserves selected rows across page windows, so every selectable server row needs a non-null value at this path.

### `name`

- type: `string`
- default: `null`

A unique name for this table. This will be used to store the user's preferences for how dense the table is, for example. Without a name, this option will not be available. The name will be used directly in `localStorage`, prefixed with `data-table:`, so should be safe for users.

### `enableSearch`

- type: `boolean`
- default: `true`

Whether to enable the table search. When enabled, anything typed into the search box will search the text for each cell case-insensitively, and hide any rows where none of the cells match.

### `enableSort`

- type: `boolean`
- default: `true`

Whether to enable the table sort. When enabled, columns marked as sortable (the default) can be ordered ascending or descending.

While sorting is off, the table ignores any sort in its state and never changes it.

### `enableSelection`

- type: `boolean`
- default: `false`

Whether to enable selection. When enabled, a new column is added to the start of the table with selection checkboxes. Bind `v-model` to provide the selected raw rows and receive user changes.

### `searchPlaceholder`

- type: `string`
- default: `null`

The placeholder to apply to the search input.

### `overflowLabel`

- type: `string`
- default: `null`

Provide a short phrase describing what the table shows, for example `Recent orders` or `Team members`, so screen reader users can identify the scrollable region when the table has no visible caption. The caption takes precedence when both are provided.

### `headingLevel`

- type: `string`
- default: `h2`

The heading level to use for any introduction to this table. Choose it based on the heading levels already used around this component; the library can't detect this automatically.

### `headingClasses`

- type: `string`
- default: `font-bold text-content-strong`

Classes to apply to all headings in the table, merged with any column-level `headingClasses`. Conflicting classes replace the heading defaults.

### `cellClasses`

- type: `string`
- default: `text-content-muted`

Classes to apply to all standard cells in the table, merged with any column-level `cellClasses`. Conflicting classes replace the cell defaults. Primary cells keep their stronger colour and weight unless their column classes replace them. Cell content sits inside the `field-value` wrapper, so flex or grid classes on the cell lay out that wrapper rather than the content directly.

## Methods

### `setSearchQuery`

Set the table's current search query, overriding any current search. This could be used in conjunction with a cell template to allow the user to find all similar rows, for example.

| Parameter     | Type   | Description                  |
| ------------- | ------ | ---------------------------- |
| `searchQuery` | string | The new search query to set. |

## Styling hooks

| Attribute                       | Element          | Notes                                                                                 |
| ------------------------------- | ---------------- | ------------------------------------------------------------------------------------- |
| `data-component="data-table"`   | Root             | Scope styles to this component                                                        |
| `data-part="scroll-indicators"` | Indicator shell  | Hosts the shading for columns outside view                                            |
| `data-part="card-controls"`     | Card controls    | Contains the sort and select-all controls last in the toolbar on narrow cards         |
| `data-part="scroll-region"`     | Scroll container | Contains the table and owns horizontal scrolling                                      |
| `data-part="field-label"`       | Card field label | Shows the column label beside the value with a guide line; hidden from screen readers |
| `data-part="field-value"`       | Field value      | Contains the cell value or custom cell content, aligned to the card's right edge      |
| `data-part="row-link"`          | Narrow card link | The link stretched across a linked narrow card                                        |

## Examples

### Basic table

```html
<data-table v-bind="{ data }" />
```

### Cell overrides

```html
<data-table v-bind="{ data }">
	<template #title="{ cell }">
		<span class="flex items-center gap-2">
			<icon-film />
			{{ cell }}
		</span>
	</template>
</data-table>
```

### Server-fetched rows

The consumer adapts the raw response before passing the current page to `data`. This example keeps request construction, response mapping, and the fetch lifecycle outside the table.

```vue
<script setup>
import { isNumber } from "@lewishowles/helpers/number";
import { isObject } from "@lewishowles/helpers/object";
import { ref, watch } from "vue";

const columns = {
	name: { label: "Name", primary: true },
	email: { label: "Email" },
	team: {
		label: "Team",
		source: "team.name",
		sortSource: "team.name",
	},
};

const data = ref([]);
const totalRows = ref(0);
const loading = ref(false);
const error = ref(null);

const state = ref({
	page: 1,
	itemsPerPage: 10,
	sort: null,
	filters: { search: "" },
});

async function fetchUsers(currentState, signal) {
	loading.value = true;
	error.value = null;

	try {
		const params = new URLSearchParams({
			page: String(currentState.page),
			itemsPerPage: String(currentState.itemsPerPage),
			search: String(currentState.filters.search ?? ""),
			sortField: currentState.sort?.field ?? "",
			sortDirection: currentState.sort?.direction ?? "",
		});

		const response = await fetch(`/api/users?${params}`, { signal });

		if (!response.ok) {
			throw new Error("Unable to load users.");
		}

		const result = await response.json();

		if (!isObject(result) || !Array.isArray(result.items) || !isNumber(result.total)) {
			throw new Error("The server returned invalid user data.");
		}

		data.value = result.items.map(({ id, name, email, team }) => ({
			id,
			name,
			email,
			team,
		}));

		totalRows.value = result.total;
	} catch (requestError) {
		if (!signal.aborted) {
			error.value = requestError;
		}
	} finally {
		if (!signal.aborted) {
			loading.value = false;
		}
	}
}

watch(
	state,
	async (currentState, _previousState, onCleanup) => {
		const controller = new AbortController();

		onCleanup(() => controller.abort());
		await fetchUsers(currentState, controller.signal);
	},
	{ immediate: true, deep: true },
);
</script>

<template>
	<data-table
		mode="server"
		v-model:state="state"
		v-bind="{ data, columns, totalRows, loading, error }"
	/>
</template>
```
