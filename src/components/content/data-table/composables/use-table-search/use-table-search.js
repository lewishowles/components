import { computed, ref, watch } from "vue";
import { isNonEmptyArray } from "@lewishowles/helpers/array";
import { isFunction } from "@lewishowles/helpers/general";
import { getPathValue, isNonEmptyObject } from "@lewishowles/helpers/object";
import { isNonEmptyString } from "@lewishowles/helpers/string";

/**
 * Manage the table query and matching rows. A column can opt out with
 * `searchable: false` or use a custom `searchCallback` matcher.
 *
 * @param  {object}  internalData
 *     A ref of the table's internalised rows.
 * @param  {object}  columns
 *     A ref of the columns and their search rules.
 * @param  {object}  options
 *     Settings for a table whose search is controlled by a server.
 *
 * @returns  {object}
 *     The matching rows, current query, and whether a query is active.
 */
export default function useTableSearch(internalData, columns, options = {}) {
	// The server settings used to read and report the current query.
	const { isServerMode = ref(false), state = ref(null) } = options;

	// The current search query, as provided by the search sub-component.
	const searchQuery = ref(
		isServerMode.value && isNonEmptyString(state.value?.filters?.search)
			? state.value.filters.search
			: "",
	);

	// Whether we have a search term, and thus whether the user is currently
	// searching.
	const haveSearchQuery = computed(() => isNonEmptyString(searchQuery.value));

	// The rows matching the current query across searchable columns.
	const filteredRows = computed(() => {
		if (isServerMode.value) {
			return internalData.value;
		}

		if (!isNonEmptyArray(internalData.value)) {
			return [];
		}

		if (!haveSearchQuery.value) {
			return internalData.value;
		}

		// The case-insensitive query used by the default matcher.
		const searchTerm = searchQuery.value.toLowerCase();

		return internalData.value.reduce((rows, row) => {
			// The cells available to match in this row.
			const rowContent = getPathValue(row, "content");

			if (!isNonEmptyObject(rowContent)) {
				return rows;
			}

			// Whether any searchable cell in the row matches the query.
			const includesTerm = Object.entries(rowContent).some(([columnKey, cell]) => {
				// Only columns with an explicit definition are searched. Within
				// those, `searchable: false` opts a column out.
				const columnDefined = columnKey in (columns.value ?? {});
				// A configured column can opt out of search matching.
				const searchableColumn = columnDefined && columns.value[columnKey]?.searchable !== false;

				// If this column isn't searchable, we don't need to check it.
				if (!searchableColumn) {
					return false;
				}

				// The normalised text prepared for this cell's search.
				const searchableContent = getPathValue(cell, "configuration.searchable");
				// If the column has a custom search callback, use that over our
				// default match rule.
				const searchCallback = columns.value[columnKey]?.searchCallback;

				if (isFunction(searchCallback)) {
					return searchCallback({
						searchQuery: searchQuery.value,
						columnKey,
						cell: searchableContent,
						row,
					});
				}

				return isNonEmptyString(searchableContent) && searchableContent.includes(searchTerm);
			});

			// Add a row when one of its searchable columns matches the query.
			if (includesTerm) {
				rows.push(row);
			}

			return rows;
		}, []);
	});

	// Keep the server filter state in the single controlled state model.
	watch(searchQuery, (value) => {
		if (!isServerMode.value) {
			return;
		}

		// The controlled state whose search filter will be updated.
		const currentState = state.value ?? {};
		// Preserve any filters unrelated to the current search query.
		const currentFilters = currentState.filters ?? {};

		if (currentState.page === 1 && currentFilters.search === value) {
			return;
		}

		state.value = {
			...currentState,
			filters: { ...currentFilters, search: value },
			page: 1,
		};
	});

	// Reflect externally controlled server filters in the search input.
	watch(
		() => state.value?.filters?.search,
		(value) => {
			if (!isServerMode.value) {
				return;
			}

			// The query reflected in the search input after an external update.
			const nextQuery = isNonEmptyString(value) ? value : "";

			if (nextQuery !== searchQuery.value) {
				searchQuery.value = nextQuery;
			}
		},
	);

	return {
		filteredRows,
		haveSearchQuery,
		searchQuery,
	};
}
