<template>
	<component-page>
		<template #title>Data table</template>

		<template #introduction>
			<p>
				<code>data-table</code>
				can display complex data with minimal effort. From hiding columns to controlling their
				order, managing data is simple and means that the minimum amount of data manipulation needs
				to be done beforehand.
			</p>
			<p>
				When it comes to whether to format data before passing it to the table, versus formatting it
				using cell templates, the latter is recommended. If the data is passed to the table in a
				more raw form, it may be easier for a table to be sortable out of the box (for example, with
				integers versus formatted currency strings). You then have ultimate control over formatting
				for each cell, in a way that's more flexible than passing pre-formatted data through.
			</p>
			<p>
				For server-fetched data, use
				<code>mode="server"</code>
				with one
				<code>v-model:state</code>
				ref. Watch that state to run a plain
				<code>fetch</code>
				, adapt the raw response into the current page, and pass the related
				<code>data</code>
				,
				<code>columns</code>
				,
				<code>totalRows</code>
				,
				<code>loading</code>
				, and
				<code>error</code>
				values together. The table does not build requests or translate API responses. When
				selection is enabled, each raw row needs a stable value at the
				<code>rowKey</code>
				path.
			</p>
		</template>

		<component-props>
			<component-prop id="prop-data">
				<template #name>data</template>

				<template #type>Array</template>

				<template #default-value>[]</template>

				<p>
					An array of objects containing the data to display in the table. Each object represents a
					single row, containing a key for each column of the table, which itself contains the
					content for that column.
				</p>
			</component-prop>

			<component-prop id="prop-columns">
				<template #name>columns</template>

				<template #type>Object</template>

				<template #default-value>{}</template>

				<p>Any additional configuration for columns.</p>

				<p>
					<strong>Note:</strong>
					Any column without configuration will not be displayed. This is to make it easier to hide
					unnecessary columns, and to help enforce proper labelling of column data.
				</p>

				<h4>Available configuration keys</h4>

				<table>
					<thead>
						<tr>
							<th>Key</th>
							<th>Type</th>
							<th>Default</th>
							<th>Description</th>
						</tr>
					</thead>
					<tbody>
						<tr>
							<td><code>label</code></td>
							<td><code>string</code></td>
							<td><code>&quot;&quot;</code></td>
							<td>The label to display in the column header.</td>
						</tr>
						<tr>
							<td><code>hidden</code></td>
							<td><code>boolean</code></td>
							<td><code>false</code></td>
							<td>
								Whether this column is hidden, allowing hidden columns to be more explicitly defined
								where helpful.
							</td>
						</tr>
						<tr>
							<td><code>searchable</code></td>
							<td><code>boolean</code></td>
							<td><code>true</code></td>
							<td>
								Whether this column is included in searches. If false, search will ignore this
								column entirely.
							</td>
						</tr>
						<tr>
							<td><code>searchCallback</code></td>
							<td><code>function</code></td>
							<td><code>null</code></td>
							<td>
								A custom search matcher to be applied when performing a search on this column. Given
								the
								<code>searchQuery</code>
								,
								<code>columnKey</code>
								,
								<code>cell</code>
								and
								<code>row</code>
								, returns
								<code>true</code>
								for a matching search, or
								<code>false</code>
								otherwise.
							</td>
						</tr>
						<tr>
							<td><code>searchableContentCallback</code></td>
							<td><code>function</code></td>
							<td><code>null</code></td>
							<td>
								Provides custom searchable content for this column. Given the
								<code>columnKey</code>
								and
								<code>rowData</code>
								, returns a string to use instead of the cell content.
							</td>
						</tr>
						<tr>
							<td><code>sortable</code></td>
							<td><code>boolean</code></td>
							<td><code>true</code></td>
							<td>Whether this column can be sorted.</td>
						</tr>
						<tr>
							<td><code>sortableContentCallback</code></td>
							<td><code>function</code></td>
							<td><code>null</code></td>
							<td>
								Provides custom sortable content for this column. Given the
								<code>columnKey</code>
								and
								<code>rowData</code>
								, returns a string to use instead of the cell content.
							</td>
						</tr>
						<tr>
							<td><code>align</code></td>
							<td><code>string</code></td>
							<td><code>left</code></td>
							<td>
								The alignment of the column. Anything but &quot;right&quot; will be treated as
								&quot;left&quot;.
							</td>
						</tr>
						<tr>
							<td><code>primary</code></td>
							<td><code>boolean</code></td>
							<td><code>false</code></td>
							<td>
								Whether this is the primary column. Primary cells render as
								<code>&lt;th scope="row"&gt;</code>
								rather than
								<code>&lt;td&gt;</code>
								, which helps screen readers associate row headers with their data.
							</td>
						</tr>
						<tr>
							<td><code>headingClasses</code></td>
							<td><code>string</code></td>
							<td><code>&quot;&quot;</code></td>
							<td>Classes to apply only to this column's heading.</td>
						</tr>
						<tr>
							<td><code>cellClasses</code></td>
							<td><code>string</code></td>
							<td><code>&quot;&quot;</code></td>
							<td>
								Classes to apply only to this column's cells. Cell content sits inside the
								<code>field-value</code>
								wrapper, so flex or grid classes on the cell lay out that wrapper rather than the
								content directly.
							</td>
						</tr>
						<tr>
							<td><code>columnClasses</code></td>
							<td><code>string</code></td>
							<td><code>&quot;&quot;</code></td>
							<td>Classes to apply to both this column's heading and cells.</td>
						</tr>
						<tr>
							<td><code>tabularNums</code></td>
							<td><code>boolean</code></td>
							<td><code>true</code></td>
							<td>
								Applies tabular number formatting to cells in this column so digits align
								vertically. Set to
								<code>false</code>
								to let digits keep their natural widths.
							</td>
						</tr>
					</tbody>
				</table>
			</component-prop>

			<component-prop id="prop-mode">
				<template #name>mode</template>

				<template #type>"client" | "server"</template>

				<template #default-value>"client"</template>

				<p>
					Use
					<code>"client"</code>
					for local filtering, sorting, and pagination, or
					<code>"server"</code>
					when the consumer supplies the current page and controls requests through
					<code>v-model:state</code>
					.
				</p>
			</component-prop>

			<component-prop id="prop-narrow-layout">
				<template #name>narrowLayout</template>

				<template #type>"cards" | "scroll"</template>

				<template #default-value>"cards"</template>

				<p>
					Rows appear as cards when the table itself is narrow. Use
					<code>"scroll"</code>
					to keep the column headers and horizontal scrolling when comparing values across columns.
					Give an overflowing table a caption or
					<code>overflowLabel</code>
					so its scroll region has an accessible name.
				</p>
			</component-prop>

			<component-prop id="prop-state">
				<template #name>state</template>

				<template #type>Object</template>

				<p>
					The controlled server state containing
					<code>page</code>
					,
					<code>itemsPerPage</code>
					,
					<code>sort</code>
					, and
					<code>filters</code>
					.
					<code>itemsPerPage</code>
					controls pagination counts and range labels. Fetching remains the consumer's
					responsibility.
				</p>
			</component-prop>

			<component-prop id="prop-total-rows">
				<template #name>totalRows</template>

				<template #type>Number</template>

				<p>The total number of rows available from the server. Required in server mode.</p>
			</component-prop>

			<component-prop id="prop-loading">
				<template #name>loading</template>

				<template #type>Boolean</template>

				<p>Whether server data is loading. Required in server mode.</p>
			</component-prop>

			<component-prop id="prop-error">
				<template #name>error</template>

				<template #type>String | Error | null</template>

				<p>
					The current server loading error, or
					<code>null</code>
					when there is no error.
				</p>
			</component-prop>

			<component-prop id="prop-row-link">
				<template #name>rowLink</template>

				<template #type>Function</template>

				<template #default-value>null</template>

				<p>
					Receives the raw row and returns where its narrow card links to. Return a string to render
					a normal link, a Vue Router location to render a
					<code>RouterLink</code>
					link, or return nothing (any falsy value) to leave that row unlinked. The link covers the
					narrow card only, so provide a separate link in a column for wide widths. Register
					<code>RouterLink</code>
					before returning a router location, or Vue warns about an unresolved component and the row
					stays unlinked.
				</p>

				<p>
					With the
					<code>row-card</code>
					slot or a last actions column, the row link comes after the card's content and controls in
					tab order. Otherwise, the link sits in the actions cell, or in the first cell that isn't
					the primary column when there is no actions column, so controls in later cells come after
					it. Keep the actions column last when using row links.
				</p>

				<p>
					The row link stretches an invisible layer over the whole card, and the table lifts
					buttons, links and other controls above that layer so they stay clickable. A wrapper with
					its own stacking context, such as one with isolation, a transform, opacity below 1, or a
					z-index of 0 or less, keeps its controls under the layer, so tapping them opens the row
					instead. Keep controls in a linked card outside such wrappers. Card-variant checkbox and
					radio options create that kind of wrapper themselves, so they can't be used inside a
					linked card.
				</p>
			</component-prop>

			<component-prop id="prop-row-key">
				<template #name>rowKey</template>

				<template #type>String</template>

				<template #default-value>"id"</template>

				<p>
					The raw row property used as the stable identity for selection across server pages. Dotted
					paths are supported. Every selectable server row needs a non-null value at this path.
				</p>
			</component-prop>

			<component-prop id="prop-name">
				<template #name>name</template>

				<template #type>String</template>

				<template #default-value>null</template>

				<p>
					A unique name for this table. This will be used to store the user's preferences for how
					dense the table is, for example. Without a name, this option will not be available. The
					name will be used directly in
					<code>localStorage</code>
					, prefixed with
					<code>data-table:</code>
					, so should be safe for users.
				</p>
			</component-prop>

			<component-prop id="prop-enable-search">
				<template #name>enableSearch</template>

				<template #type>Boolean</template>

				<template #default-value>true</template>

				<p>
					Whether to enable the table search. When enabled, anything typed into the search box will
					search the text for each cell case-insensitively, and hide any rows where none of the
					cells match.
				</p>
			</component-prop>

			<component-prop id="prop-enable-sort">
				<template #name>enableSort</template>

				<template #type>Boolean</template>

				<template #default-value>true</template>

				<p>
					Whether to enable the table sort. When enabled, columns marked as sortable (the default)
					can be ordered ascending or descending. While sorting is off, the table ignores any sort
					in its state and never changes it.
				</p>
			</component-prop>

			<component-prop id="prop-enable-selection">
				<template #name>enableSelection</template>

				<template #type>Boolean</template>

				<template #default-value>false</template>

				<p>
					Whether to enable selection. When enabled, a new column is added to the start of the table
					to include selection checkboxes, and v-model on the table returns the selected rows' data.
				</p>
			</component-prop>

			<component-prop id="prop-search-placeholder">
				<template #name>searchPlaceholder</template>

				<template #type>String</template>

				<template #default-value>null</template>

				<p>The placeholder to apply to the search input.</p>
			</component-prop>

			<component-prop id="prop-heading-classes">
				<template #name>headingClasses</template>

				<template #type>string</template>

				<template #default-value>font-bold text-grey-700 dark:text-white/60</template>

				<p>
					Additional classes to apply to all headings in the table, merged with any column-level
					<code>headingClasses</code>
					. Cell padding will always apply.
				</p>
			</component-prop>

			<component-prop id="prop-cell-classes">
				<template #name>cellClasses</template>

				<template #type>string</template>

				<template #default-value>text-sm text-grey-800 dark:text-grey-100</template>

				<p>
					Additional classes to apply to all standard cells in the table, merged with any
					column-level
					<code>cellClasses</code>
					. Cell padding will always apply. Cell content sits inside the
					<code>field-value</code>
					wrapper, so flex or grid classes on the cell lay out that wrapper rather than the content
					directly.
				</p>
			</component-prop>
		</component-props>

		<component-slots>
			<component-slot id="slot-table-title">
				<template #name>table-title</template>

				<p>Any title to display with this table.</p>
			</component-slot>

			<component-slot id="slot-table-introduction">
				<template #name>table-introduction</template>

				<p>Any introduction to display with this table.</p>
			</component-slot>

			<component-slot id="slot-caption">
				<template #name>caption</template>

				<p>
					An optional visible caption to display above the table. When the table overflows its
					container, this caption is also used to label the scrollable region for assistive
					technology.
				</p>
			</component-slot>

			<component-slot id="slot-post-search">
				<template #name>post-search</template>

				<p>A slot to allow adding content to the table's title bar, after the search box.</p>
			</component-slot>

			<component-slot id="slot-pre-configuration">
				<template #name>pre-configuration</template>

				<p>
					A slot to allow adding content to the table's title bar, before configuration controls.
				</p>
			</component-slot>

			<component-slot id="slot-search-label">
				<template #name>search-label</template>

				<p>The label to use for the search box.</p>
			</component-slot>

			<component-slot id="slot-reset-search-label">
				<template #name>reset-search-label</template>

				<template #default-value>"Reset search"</template>

				<p>The label to use for the "Reset search" button.</p>
			</component-slot>

			<component-slot id="slot-sorted-hint">
				<template #name>sorted-hint</template>

				<template #default-value>`Sorted by {sortedColumn} ascending/descending`</template>

				<p>
					A screen-reader-only hint rendered inside the caption area, announcing which column the
					table is currently sorted by. Only rendered when a column is sorted.
				</p>

				<table>
					<thead>
						<tr>
							<th>Slot prop</th>
							<th>Type</th>
							<th>Description</th>
						</tr>
					</thead>
					<tbody>
						<tr>
							<td><code>sortedColumn</code></td>
							<td>string</td>
							<td>The label of the column currently being sorted.</td>
						</tr>
						<tr>
							<td><code>ascending</code></td>
							<td>boolean</td>
							<td>Whether the column is sorted ascending.</td>
						</tr>
					</tbody>
				</table>
			</component-slot>

			<component-slot id="slot-no-data-message">
				<template #name>no-data-message</template>

				<template #default-value>"No data to display."</template>

				<p>
					The message to display in place of the table when no data could be found. Search, custom
					toolbar controls, and configuration remain available above the message when enabled.
				</p>
			</component-slot>

			<component-slot id="slot-loading-label">
				<template #name>loading-label</template>

				<template #default-value>"Loading data"</template>

				<p>The accessible label shown while server data is loading.</p>
			</component-slot>

			<component-slot id="slot-error">
				<template #name>error</template>

				<p>The content shown when server data fails to load.</p>

				<table>
					<thead>
						<tr>
							<th>Slot prop</th>
							<th>Type</th>
							<th>Description</th>
						</tr>
					</thead>
					<tbody>
						<tr>
							<td><code>error</code></td>
							<td><code>string | Error | null</code></td>
							<td>The current server loading error.</td>
						</tr>
					</tbody>
				</table>
			</component-slot>

			<component-slot id="slot-no-results-message">
				<template #name>no-results-message</template>

				<template #default-value>
					"No results could be found for term &lt;span
					class=&quot;font-bold&quot;&gt;&quot;&#123;&#123; searchQuery
					&#125;&#125;&quot;&lt;/span&gt;."
				</template>

				<p>The message to display when no data could be found for the current search term.</p>

				<table>
					<thead>
						<tr>
							<th class="whitespace-nowrap">Slot prop</th>
							<th>Type</th>
							<th>Description</th>
						</tr>
					</thead>
					<tbody>
						<tr>
							<td><code>searchQuery</code></td>
							<td><code>string</code></td>
							<td>The current search query in the table.</td>
						</tr>
					</tbody>
				</table>
			</component-slot>

			<component-slot id="slot-columnName_heading">
				<template #name>&lt;columnName&gt;_heading</template>

				<template #default-value>
					The heading provided within `configuration`, or the column key.
				</template>

				<p>
					Provides the ability to override the label for a particular column, by its key from the
					original data. The slot receives that column's key and current label.
				</p>

				<table>
					<thead>
						<tr>
							<th>Slot prop</th>
							<th>Type</th>
							<th>Description</th>
						</tr>
					</thead>
					<tbody>
						<tr>
							<td><code>key</code></td>
							<td>string</td>
							<td>The key for this column, as determined by the original data provided.</td>
						</tr>
						<tr>
							<td><code>label</code></td>
							<td>string</td>
							<td>The current label for the column, as determined by any column configuration.</td>
						</tr>
					</tbody>
				</table>
			</component-slot>

			<component-slot id="slot-columnName">
				<template #name>&lt;columnName&gt;</template>

				<template #default-value>The cell content as text.</template>

				<p>
					Provides the ability to override the display for a particular column, by its key from the
					original data. Provided to the slot are the content of the cell itself, as well as the
					rest of its row, allowing cells to be combined where necessary.
				</p>

				<table>
					<thead>
						<tr>
							<th>Slot prop</th>
							<th>Type</th>
							<th>Description</th>
						</tr>
					</thead>
					<tbody>
						<tr>
							<td><code>cell</code></td>
							<td>string</td>
							<td>
								The original content of the cell, as provided in
								<code>data</code>
								.
							</td>
						</tr>
						<tr>
							<td><code>row</code></td>
							<td>object</td>
							<td>The content of the entire row that the cell belongs to.</td>
						</tr>
					</tbody>
				</table>
			</component-slot>

			<component-slot id="slot-select-all-rows-label">
				<template #name>select-all-rows-label</template>

				<template #default-value>"Select all rows"</template>

				<p>
					The label for the "select" checkbox that represents all rows. It is visible above cards
					and hidden in the table header.
				</p>
			</component-slot>

			<component-slot id="slot-select-row-label">
				<template #name>select-row-label</template>

				<template #default-value>"Select row"</template>

				<p>
					The hidden label for each &quot;select&quot; checkbox, used when
					<code>enableSelection</code>
					is true.
				</p>

				<table>
					<thead>
						<tr>
							<th>Slot prop</th>
							<th>Type</th>
							<th>Description</th>
						</tr>
					</thead>
					<tbody>
						<tr>
							<td><code>row</code></td>
							<td>object</td>
							<td>The data for the current row.</td>
						</tr>
						<tr>
							<td><code>rowNumber</code></td>
							<td>number</td>
							<td>The 1-based position of the row in the list.</td>
						</tr>
					</tbody>
				</table>
			</component-slot>

			<component-slot id="slot-row-card">
				<template #name>row-card</template>

				<p>
					Replace each narrow card's content with your own row layout. The table still provides the
					card container, and the row checkbox sits in its own column at the start of the card. The
					slot receives
					<code>row</code>
					(the raw row) and
					<code>rowNumber</code>
					(the 1-based row position). Wide rows keep their usual column cells.
				</p>
			</component-slot>

			<component-slot id="slot-row-link-label">
				<template #name>row-link-label</template>

				<p>
					Override the narrow card link's accessible name. The slot receives the raw
					<code>row</code>
					and its 1-based
					<code>rowNumber</code>
					position. Without this slot, the link uses the primary column's content, or View row N
					when there is no primary column.
				</p>
			</component-slot>

			<component-slot id="slot-configure-label">
				<template #name>configure-label</template>

				<template #default-value>"Configure"</template>

				<p>
					The label for the "Configure" dropdown, including display options and column visibility.
				</p>
			</component-slot>

			<component-slot id="slot-display-options-label">
				<template #name>display-options-label</template>

				<template #default-value>"Display options"</template>

				<p>The label for the "Display" options in the configure dropdown.</p>
			</component-slot>

			<component-slot id="slot-display-option-compact-label">
				<template #name>display-option-compact-label</template>

				<template #default-value>"Compact"</template>

				<p>The label for the "Compact" display option.</p>
			</component-slot>

			<component-slot id="slot-display-option-standard-label">
				<template #name>display-option-standard-label</template>

				<template #default-value>"Standard"</template>

				<p>The label for the "Standard" display option.</p>
			</component-slot>

			<component-slot id="slot-display-option-relaxed-label">
				<template #name>display-option-relaxed-label</template>

				<template #default-value>"Relaxed"</template>

				<p>The label for the "Relaxed" display option.</p>
			</component-slot>

			<component-slot id="slot-column-visibility-label">
				<template #name>column-visibility-label</template>

				<template #default-value>"Columns"</template>

				<p>The label for the "Columns" options in the configure dropdown.</p>
			</component-slot>

			<component-slot id="slot-sort-instruction">
				<template #name>sort-instruction</template>

				<template #default-value>`(sortable; activate to sort ascending)`</template>

				<p>
					A screen-reader-only instruction inside each sortable column's heading button, describing
					the column's current sort state and what activating it will do. Included only for sortable
					columns. The default text varies by state:
					<code>(sortable; activate to sort ascending)</code>
					when unsorted,
					<code>(sorted ascending; activate to sort descending)</code>
					when sorted ascending, and
					<code>(sorted descending; activate to sort ascending)</code>
					when sorted descending.
				</p>

				<table>
					<thead>
						<tr>
							<th>Slot prop</th>
							<th>Type</th>
							<th>Description</th>
						</tr>
					</thead>
					<tbody>
						<tr>
							<td><code>label</code></td>
							<td>string</td>
							<td>The label of the column.</td>
						</tr>
						<tr>
							<td><code>sorted</code></td>
							<td>boolean</td>
							<td>Whether this is the column the table is currently sorted by.</td>
						</tr>
						<tr>
							<td><code>direction</code></td>
							<td>string | null</td>
							<td>
								The sort direction (
								<code>"ascending"</code>
								or
								<code>"descending"</code>
								), or
								<code>null</code>
								when unsorted.
							</td>
						</tr>
					</tbody>
				</table>
			</component-slot>

			<component-slot id="slot-sort-by-label">
				<template #name>sort-by-label</template>
				<template #default-value>"Sort by"</template>
				<p>
					The label for the sort select above narrow cards. The select lists sortable columns only
					and shows an empty option with this label before a column is chosen.
				</p>
			</component-slot>

			<component-slot id="slot-sort-direction-label">
				<template #name>sort-direction-label</template>
				<template #default-value>"Sort direction:"</template>
				<p>
					The screen-reader-only prefix for the card sort direction button. The button appears after
					a column is chosen, so its name reads, for example, "Sort direction: Ascending".
				</p>
			</component-slot>

			<component-slot id="slot-sort-ascending-label">
				<template #name>sort-ascending-label</template>
				<template #default-value>"Ascending"</template>
				<p>
					The label on the card sort direction button while the active column is sorted ascending.
				</p>
			</component-slot>

			<component-slot id="slot-sort-descending-label">
				<template #name>sort-descending-label</template>
				<template #default-value>"Descending"</template>
				<p>
					The label on the card sort direction button while the active column is sorted descending.
				</p>
			</component-slot>

			<component-slot id="slot-sort-status">
				<template #name>sort-status</template>

				<template #default-value>`Sorted by {column} ascending/descending`</template>

				<p>
					The screen-reader-only announcement made when the table is sorted. Rendered inside a
					<code>role="status"</code>
					live region.
				</p>

				<table>
					<thead>
						<tr>
							<th>Slot prop</th>
							<th>Type</th>
							<th>Description</th>
						</tr>
					</thead>
					<tbody>
						<tr>
							<td><code>column</code></td>
							<td>string</td>
							<td>The label of the column currently being sorted.</td>
						</tr>
						<tr>
							<td><code>ascending</code></td>
							<td>boolean</td>
							<td>Whether the column is sorted ascending.</td>
						</tr>
					</tbody>
				</table>
			</component-slot>

			<component-slot id="slot-search-status">
				<template #name>search-status</template>

				<template #default-value>
					`Showing {count} result(s) for "{query}"` / `No results for "{query}"`
				</template>

				<p>
					The screen-reader-only announcement made when the search results change. Rendered inside a
					<code>role="status"</code>
					live region.
				</p>

				<table>
					<thead>
						<tr>
							<th>Slot prop</th>
							<th>Type</th>
							<th>Description</th>
						</tr>
					</thead>
					<tbody>
						<tr>
							<td><code>count</code></td>
							<td>number</td>
							<td>The number of results found.</td>
						</tr>
						<tr>
							<td><code>query</code></td>
							<td>string</td>
							<td>The current search query.</td>
						</tr>
					</tbody>
				</table>
			</component-slot>

			<component-slot id="slot-selection-status">
				<template #name>selection-status</template>

				<template #default-value>
					`{selectedCount} of {total} rows selected` / `All {total} rows selected` / `All rows
					deselected`
				</template>

				<p>
					The screen-reader-only announcement made when the row selection changes. Only active when
					<code>enableSelection</code>
					is enabled. Rendered inside a
					<code>role="status"</code>
					live region.
				</p>

				<table>
					<thead>
						<tr>
							<th>Slot prop</th>
							<th>Type</th>
							<th>Description</th>
						</tr>
					</thead>
					<tbody>
						<tr>
							<td><code>selectedCount</code></td>
							<td>number</td>
							<td>The number of rows currently selected.</td>
						</tr>
						<tr>
							<td><code>total</code></td>
							<td>number</td>
							<td>The total number of rows available for selection.</td>
						</tr>
						<tr>
							<td><code>allSelected</code></td>
							<td>boolean</td>
							<td>Whether all available rows are currently selected.</td>
						</tr>
					</tbody>
				</table>
			</component-slot>

			<component-slot id="slot-selected-row-count-label">
				<template #name>selected-row-count-label</template>

				<template #default-value>`&#123;&#123; selectedCount &#125;&#125; rows selected`</template>

				<p>
					The label for the number of rows currently selected. This is only shown if
					<code>enableSelection</code>
					is enabled.
				</p>

				<table>
					<thead>
						<tr>
							<th>Slot prop</th>
							<th>Type</th>
							<th>Description</th>
						</tr>
					</thead>
					<tbody>
						<tr>
							<td><code>selectedCount</code></td>
							<td>string</td>
							<td>The count of rows currently selected.</td>
						</tr>
					</tbody>
				</table>
			</component-slot>

			<component-slot id="slot-page-number-label">
				<template #name>page-number-label</template>

				<p>The label for each individual page number button in the pagination controls.</p>

				<table>
					<thead>
						<tr>
							<th>Slot prop</th>
							<th>Type</th>
							<th>Description</th>
						</tr>
					</thead>
					<tbody>
						<tr>
							<td><code>page</code></td>
							<td>number</td>
							<td>The page number.</td>
						</tr>
					</tbody>
				</table>
			</component-slot>

			<component-slot id="slot-next-page-label">
				<template #name>next-page-label</template>

				<p>The label for the "next page" button in the pagination controls.</p>
			</component-slot>

			<component-slot id="slot-showing-items-label">
				<template #name>showing-items-label</template>

				<template #default-value>
					<span v-pre>
						`Showing &#123;&#123; first &#125;&#125;&ndash;&#123;&#123; last &#125;&#125; of
						&#123;&#123; total &#125;&#125; items`
					</span>
				</template>

				<p>
					A display of the current items being shown, giving the user an indication of where they
					are in the list.
				</p>

				<table>
					<thead>
						<tr>
							<th>Slot prop</th>
							<th>Type</th>
							<th>Description</th>
						</tr>
					</thead>
					<tbody>
						<tr>
							<td><code>first</code></td>
							<td>number</td>
							<td>The first item being displayed.</td>
						</tr>
						<tr>
							<td><code>last</code></td>
							<td>number</td>
							<td>The last item being displayed.</td>
						</tr>
						<tr>
							<td><code>count</code></td>
							<td>number</td>
							<td>The total number of items in the list.</td>
						</tr>
					</tbody>
				</table>
			</component-slot>
		</component-slots>

		<component-methods>
			<component-method id="method-set-search-query">
				<template #name>
					<code>setSearchQuery</code>
				</template>

				<p>
					Set the table's current search query, overriding any current search. This could be used in
					conjunction with a cell template to allow the user to find all similar rows, for example.
				</p>

				<table>
					<thead>
						<tr>
							<th>Parameter</th>
							<th>Type</th>
							<th>Description</th>
						</tr>
					</thead>
					<tbody>
						<tr>
							<td><code>searchQuery</code></td>
							<td>string</td>
							<td>The new search query to set.</td>
						</tr>
					</tbody>
				</table>
			</component-method>
		</component-methods>

		<component-styling-hooks>
			<component-styling-hook id="hook-data-component">
				<template #attribute>data-component="data-table"</template>

				<p>Present on the root element. Use to scope styles to this component.</p>
			</component-styling-hook>

			<component-styling-hook id="hook-data-part-scroll-indicators">
				<template #attribute>data-part="scroll-indicators"</template>

				<p>Hosts shading when columns continue beyond either visible edge.</p>
			</component-styling-hook>

			<component-styling-hook id="hook-data-part-card-controls">
				<template #attribute>data-part="card-controls"</template>

				<p>Contains the sort and select-all controls last in the toolbar on narrow cards.</p>
			</component-styling-hook>

			<component-styling-hook id="hook-data-part-scroll-region">
				<template #attribute>data-part="scroll-region"</template>

				<p>Contains the table and scrolls horizontally when needed.</p>
			</component-styling-hook>

			<component-styling-hook id="hook-data-part-field-label">
				<template #attribute>data-part="field-label"</template>

				<p>
					Shows the column label beside each value in card layout, with a line across the gap.
					Screen readers skip it because the column header already gives them the label.
				</p>
			</component-styling-hook>

			<component-styling-hook id="hook-data-part-field-value">
				<template #attribute>data-part="field-value"</template>

				<p>Contains the cell value or custom cell content, aligned to the card's right edge.</p>
			</component-styling-hook>

			<component-styling-hook id="hook-data-part-row-link">
				<template #attribute>data-part="row-link"</template>

				<p>The link stretched across a linked narrow card.</p>
			</component-styling-hook>
		</component-styling-hooks>

		<component-tab v-bind="{ id: 'tab-examples', icon: 'icon-code' }">
			<template #title>Examples</template>

			<h3 class="heading-4 mt-8 mb-4">Server-controlled data</h3>

			<p class="mb-4">
				The application fetches each page of raw resource rows. Use
				<code>source</code>
				to display a nested field or combination of fields directly, with no need to modify the data
				first. The table reports search, sort, and pagination changes through the
				<code>state</code>
				model. The Team column keeps its
				<code>team</code>
				key and slots but sends its
				<code>sortSource</code>
				path as the server sort field, so sorting by Team sets
				<code>state.sort.field</code>
				to
				<code>team.name</code>
				rather than the column key.
			</p>

			<code-block v-bind="{ code: serverDataTableSource }" />

			<h3 class="heading-4 mt-8 mb-4">App-style order list</h3>

			<p class="mb-4">
				Use the
				<code>row-card</code>
				slot to give narrow cards an app-style layout, and
				<code>rowLink</code>
				to make each whole card open that row's view. Name each link with the
				<code>row-link-label</code>
				slot. Row links only cover narrow cards, so keep a link in the actions column for wide
				widths.
			</p>

			<app-list-data-table />

			<code-block v-bind="{ code: appListDataTableSource }" />
		</component-tab>

		<component-playgrounds>
			<playground-data-table />
			<playground-data-table-scroll-layout />
			<playground-data-table-empty-results />
		</component-playgrounds>
	</component-page>
</template>

<script setup>
/**
 * Documents table columns, sorting, filtering and row display.
 */
import appListDataTableSource from "./examples/app-list-data-table.vue?raw";
import serverDataTableSource from "./examples/server-data-table.vue?raw";
import AppListDataTable from "./examples/app-list-data-table.vue";
import PlaygroundDataTable from "./fragments/playground-data-table.vue";
import PlaygroundDataTableScrollLayout from "./fragments/playground-data-table-scroll-layout.vue";
import PlaygroundDataTableEmptyResults from "./fragments/playground-data-table-empty-results.vue";
</script>
