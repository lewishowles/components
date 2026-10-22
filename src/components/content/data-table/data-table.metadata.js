// Data-table reference details for documentation and CLI examples.
export const dataTableMetadata = {
	name: "data-table",
	category: "content",
	summary:
		"A configurable data table with client-side or manually controlled server-side search, sort, selection, and pagination support.",
	props: [
		{
			name: "data",
			type: "array",
			required: true,
			summary: "Rows to display in the table.",
		},
		{
			name: "columns",
			type: "object",
			default: "{}",
			summary: "Column configuration.",
		},
		{
			name: "mode",
			type: "string",
			default: "client",
			values: ["client", "server"],
			summary: "Choose local data handling or consumer-controlled server data.",
		},
		{
			name: "narrowLayout",
			type: "string",
			default: "cards",
			values: ["cards", "scroll"],
			summary:
				"Show rows as cards when the table is narrow, or keep a horizontal table for comparing columns.",
		},
		{
			name: "state",
			type: "object",
			default: undefined,
			summary:
				"The controlled server state containing page, itemsPerPage, filters, and sort ({ column, direction, field } or null) when mode is server. The table derives field from the displayed column.",
		},
		{
			name: "name",
			type: "string",
			default: null,
			summary:
				"A name for the table so it can remember column visibility and density choices between visits.",
		},
		{
			name: "enableSearch",
			type: "boolean",
			default: true,
			summary: "Enable the search input.",
		},
		{
			name: "enableSort",
			type: "boolean",
			default: true,
			summary:
				"Enable sortable columns. While sorting is off, the table ignores any sort in its state and never changes it.",
		},
		{
			name: "enableSelection",
			type: "boolean",
			default: false,
			summary: "Enable row selection controls.",
		},
		{
			name: "rowKey",
			type: "string",
			default: "id",
			summary: "Raw row property used to match controlled selection.",
		},
		{
			name: "searchPlaceholder",
			type: "string",
			default: null,
			summary: "Placeholder text for the table search input.",
		},
		{
			name: "overflowLabel",
			type: "string",
			default: null,
			summary:
				"Provide a short phrase describing what the table shows, for example `Recent orders` or `Team members`, so screen reader users can identify the scrollable region when the table has no visible caption.",
		},
		{
			name: "headingClasses",
			type: "string",
			default: "font-bold text-content-strong",
			summary:
				"Classes applied to heading cells. Conflicting classes replace the heading defaults.",
		},
		{
			name: "cellClasses",
			type: "string",
			default: "text-content-muted",
			summary:
				"Classes applied to body cells. Conflicting classes replace the cell defaults. Primary cells keep their stronger colour and weight unless their column classes replace them. Cell content sits inside the `field-value` wrapper, so flex or grid classes on the cell lay out that wrapper rather than the content directly.",
		},
		{
			name: "headingLevel",
			type: "string",
			default: "h2",
			summary: "HTML heading element used for the table title.",
		},
		{
			name: "enablePagination",
			type: "boolean",
			default: true,
			summary: "Enable pagination controls below the table.",
		},
		{
			name: "totalRows",
			type: "number",
			default: undefined,
			summary: "The total number of server rows when mode is server.",
		},
		{
			name: "loading",
			type: "boolean",
			default: undefined,
			summary: "Replace table rows with a loading state when mode is server.",
		},
		{
			name: "error",
			type: "string | Error | null",
			default: undefined,
			summary: "Show a server loading error when mode is server.",
		},
		{
			name: "rowLink",
			type: "function",
			default: null,
			summary:
				"Link a narrow card to a row view. Receives the raw row; return a URL string for an anchor, a router location for a registered RouterLink, or nothing to leave the row unlinked. With row-card or a last actions column, the link follows card controls in tab order; use row-link-label to name it.",
		},
	],
	slots: [
		{ name: "table-title", summary: "Table title content." },
		{ name: "table-introduction", summary: "Introductory table content." },
		{ name: "caption", summary: "Accessible table caption." },
		{ name: "search-label", summary: "Search input label." },
		{ name: "reset-search-label", summary: "Reset search button label." },
		{ name: "post-search", summary: "Content placed after the search controls." },
		{ name: "pre-configuration", summary: "Content placed before configuration controls." },
		{ name: "sorted-hint", summary: "Screen-reader hint for the current sort state." },
		{ name: "no-data-message", summary: "Message shown when no data is available." },
		{ name: "no-results-message", summary: "Message shown when search has no results." },
		{ name: "loading-label", summary: "Accessible label shown in the loading row." },
		{ name: "error", summary: "Server error content shown in the table body." },
		{
			name: "actions",
			summary:
				"Renders row actions and adds an actions column with a visually hidden heading when columns has no actions key.",
		},
		{
			name: "actions_heading",
			summary: "Replaces the automatic actions heading with visible content.",
		},
		{ name: "<columnName>_heading", summary: "Custom heading for a column." },
		{ name: "<columnName>", summary: "Custom cell renderer for a column." },
		{ name: "select-all-rows-label", summary: "Label for selecting all rows." },
		{ name: "select-row-label", summary: "Label for selecting one row." },
		{
			name: "row-card",
			summary:
				"Replace narrow card content. The table still provides the card container, and the row checkbox sits in its own column at the start of the card. Receives the raw row and its 1-based rowNumber; wide rows keep their cells. In linked cards, controls cannot sit in their own stacking-context wrapper; card-variant checkbox and radio options are unsupported.",
		},
		{
			name: "row-link-label",
			summary:
				"Name the narrow card link using the raw row and 1-based rowNumber. Without this slot, the primary column content names the link, or View row N when there is no primary column.",
		},
		{ name: "configure-label", summary: "Label for configuration controls." },
		{ name: "display-options-label", summary: "Label for density options." },
		{ name: "display-option-compact-label", summary: "Label for compact density." },
		{ name: "display-option-standard-label", summary: "Label for standard density." },
		{ name: "display-option-relaxed-label", summary: "Label for relaxed density." },
		{ name: "column-visibility-label", summary: "Label for column visibility controls." },
		{ name: "sort-instruction", summary: "Instruction text for sortable headings." },
		{
			name: "sort-by-label",
			summary:
				"Label for the card sort select and its empty option before a column is chosen. Only sortable columns are listed.",
		},
		{
			name: "sort-direction-label",
			summary:
				"Screen-reader-only prefix for the card sort direction button, shown after a column is chosen.",
		},
		{
			name: "sort-ascending-label",
			summary:
				"Ascending label on the card sort direction button, which appears after a column is chosen.",
		},
		{
			name: "sort-descending-label",
			summary:
				"Descending label on the card sort direction button, which appears after a column is chosen.",
		},
		{ name: "sort-status", summary: "Live sort status text." },
		{ name: "search-status", summary: "Live search status text." },
		{ name: "selection-status", summary: "Selection status text." },
		{ name: "selected-row-count-label", summary: "Selected row count label." },
		{ name: "page-number-label", summary: "Page number label." },
		{ name: "next-page-label", summary: "Next page label." },
		{ name: "showing-items-label", summary: "Pagination range label." },
	],
	parts: [
		{
			name: "scroll-indicators",
			summary: "Shell displaying shading when columns continue beyond either visible edge.",
		},
		{
			name: "card-controls",
			summary: "Sort and select-all controls last in the toolbar on narrow cards.",
		},
		{
			name: "scroll-region",
			summary: "Horizontally scrollable container for the table.",
		},
		{
			name: "field-label",
			summary:
				"Column label beside a cell value in card layout, hidden from screen readers, with a guide line across the gap.",
		},
		{
			name: "field-value",
			summary:
				"Cell value or custom cell content, aligned to the right of its label in card layout.",
		},
		{
			name: "row-link",
			summary: "Link stretched across a linked narrow card.",
		},
	],
	methods: [
		{
			name: "setSearchQuery",
			summary: "Set the current table search query.",
		},
	],
	examples: [],
};
