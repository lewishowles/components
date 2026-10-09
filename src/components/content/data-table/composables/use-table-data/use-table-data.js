import { computed, ref } from "vue";
import { isNonEmptyArray } from "@lewishowles/helpers/array";
import { getPathValue, isNonEmptyObject, keys } from "@lewishowles/helpers/object";
import { isFunction } from "@lewishowles/helpers/general";
import { isNonEmptyString } from "@lewishowles/helpers/string";

/**
 * Prepare valid rows for display, search, and sorting. Each row keeps its raw
 * data and gains a unique ID and cell content from configured sources and
 * callbacks. Invalid rows are dropped.
 *
 * @param  {object}  data
 *     A ref of the data provided to the table.
 * @param  {object}  columns
 *     A ref of the columns, including cell sources and content callbacks.
 * @param  {object}  [options]
 *     Table-wide state shared with sibling composables.
 * @param  {object}  [options.isServerMode]
 *     A ref indicating server mode. When true, configured searchSource and
 *     sortSource callbacks are not invoked.
 *
 * @returns  {object}
 *     The prepared rows and whether any valid rows remain.
 */
export default function useTableData(data, columns, options = {}) {
	// Whether search and sort values are prepared by the server.
	const { isServerMode = ref(false) } = options;

	// The valid rows with display, search, and sort content for each cell.
	const internalData = computed(() => {
		if (!isNonEmptyArray(data.value)) {
			return [];
		}

		return data.value.reduce((rows, row) => {
			if (!isNonEmptyObject(row)) {
				return rows;
			}

			// Include configured columns even when a raw row omits their keys.
			const columnKeys = [...new Set([...keys(row), ...keys(columns.value)])];

			// Display, search, and sort values for each cell in this row.
			const rowContent = columnKeys.reduce((rowData, columnKey) => {
				rowData[columnKey] = {
					configuration: {
						searchable: getSearchableContent(row, columnKey),
						sortable: getSortableContent(row, columnKey),
					},
					content: getDisplayContent(row, columnKey),
				};

				return rowData;
			}, {});

			rows.push({
				configuration: {
					id: crypto.randomUUID(),
				},
				content: rowContent,
				raw: row,
			});

			return rows;
		}, []);
	});

	// Whether we have any data for our table. That is, the provided data was
	// validated and contains a non-empty array of at least one object.
	const haveData = computed(() => isNonEmptyArray(internalData.value));

	/**
	 * Get the searchable content of a cell: a configured searchSource, falling
	 * back to the cell's display content, then lowercased. A search content
	 * callback overrides that value when it returns a string. searchSource is
	 * skipped in server mode, where search is handled server-side.
	 *
	 * @param  {object}  row
	 *     The raw row provided to the table.
	 * @param  {string}  columnKey
	 *     The key for the column.
	 *
	 * @returns  {string}
	 *     Lowercase searchable text for the cell.
	 */
	function getSearchableContent(row, columnKey) {
		// The column's alternate source for search text.
		const searchSource = columns.value[columnKey]?.searchSource;

		// The value chosen from the source, display content, or callback.
		let searchableContent;

		if (!isServerMode.value && isFunction(searchSource)) {
			searchableContent = searchSource(row);
		} else if (!isServerMode.value && isNonEmptyString(searchSource)) {
			searchableContent = getPathValue(row, searchSource);
		} else {
			searchableContent = getDisplayContent(row, columnKey);
		}

		// A callback can replace the chosen search text.
		const searchableContentCallback = columns.value[columnKey]?.searchableContentCallback;

		if (isFunction(searchableContentCallback)) {
			// The callback response that may replace the search text.
			const callbackResponse = searchableContentCallback(columnKey, row);

			if (isNonEmptyString(callbackResponse)) {
				searchableContent = callbackResponse;
			}
		}

		if (!isNonEmptyString(searchableContent)) {
			searchableContent = "";
		}

		if (isNonEmptyString(searchableContent)) {
			searchableContent = searchableContent.toLowerCase();
		}

		return searchableContent;
	}

	/**
	 * Get the sortable content of a cell: a configured sortSource, falling back
	 * to the cell's display content. A sortable content callback overrides that
	 * value when it returns a string. sortSource is skipped in server mode,
	 * where sorting is handled server-side.
	 *
	 * @param  {object}  row
	 *     The raw row provided to the table.
	 * @param  {string}  columnKey
	 *     The key for the column.
	 *
	 * @returns  {unknown}
	 *     The value used to sort the cell.
	 */
	function getSortableContent(row, columnKey) {
		// The column's alternate source for its sort value.
		const sortSource = columns.value[columnKey]?.sortSource;

		// The value chosen from the source, display content, or callback.
		let sortableContent;

		if (!isServerMode.value && isFunction(sortSource)) {
			sortableContent = sortSource(row);
		} else if (!isServerMode.value && isNonEmptyString(sortSource)) {
			sortableContent = getPathValue(row, sortSource);
		} else {
			sortableContent = getDisplayContent(row, columnKey);
		}

		// A callback can replace the chosen sort value.
		const sortableContentCallback = columns.value[columnKey]?.sortableContentCallback;

		if (isFunction(sortableContentCallback)) {
			// The callback response that may replace the sort value.
			const callbackResponse = sortableContentCallback(columnKey, row);

			if (isNonEmptyString(callbackResponse)) {
				sortableContent = callbackResponse;
			}
		}

		if (isNonEmptyString(sortableContent)) {
			sortableContent = sortableContent.toLowerCase();
		}

		return sortableContent;
	}

	/**
	 * Get a cell's display content from its source or column key. Keep the raw
	 * row available to the source callback.
	 *
	 * @param  {object}  row
	 *     The raw row provided to the table.
	 * @param  {string}  columnKey
	 *     The key for the column.
	 *
	 * @returns  {unknown}
	 *     The value displayed in the cell.
	 */
	function getDisplayContent(row, columnKey) {
		// The configured field path or callback used to read the raw row.
		const source = columns.value[columnKey]?.source;

		if (isFunction(source)) {
			return source(row);
		}

		return getPathValue(row, isNonEmptyString(source) ? source : columnKey);
	}

	return {
		haveData,
		internalData,
	};
}
