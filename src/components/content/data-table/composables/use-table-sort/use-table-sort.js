import { computed, ref, watch } from "vue";
import { isNonEmptyString } from "@lewishowles/helpers/string";
import { sortByProperty } from "@lewishowles/helpers/array";

// The directions a column can be sorted in. Each value is also the sorted
// column's `aria-sort` value.
export const sortDirections = { ASCENDING: "ascending", DESCENDING: "descending" };

/**
 * Manage the table's sorted column and direction, sorted rows, and helpers that
 * describe the sort state.
 *
 * @param  {object}  filteredRows
 *     A ref of the rows to sort, already filtered by any search.
 * @param  {object}  columnDefinitions
 *     A ref of the column definitions, used to validate sort targets.
 * @param  {object}  options
 *     Optional settings for the sort.
 * @param  {object}  options.enabled
 *     A ref indicating whether sorting is on. While off, no column is sorted
 *     and rows keep their given order; the table never writes a sort to state.
 *     Defaults to on.
 * @param  {object}  options.isServerMode
 *     A ref indicating whether the server sorts rows. If so, rows stay in their
 *     given order and sort changes are written to state instead.
 * @param  {object}  options.state
 *     A ref of table state. Its sort sets the starting sort; in server mode, it
 *     receives every sort change.
 *
 * @returns  {object}
 *     The sorted rows, sort state, and actions used by the table.
 */
export default function useTableSort(filteredRows, columnDefinitions, options = {}) {
	// The sort settings supplied by the parent table.
	const { enabled = ref(true), isServerMode = ref(false), state = ref(null) } = options;
	// The column the user or state last chose to sort by. It's kept while
	// sorting is off, so the same sort comes back when sorting is turned on
	// again.
	const selectedColumn = ref(state.value?.sort?.column ?? null);
	// The column currently sorted. When null, rows are shown in their provided
	// order, which is always the case while sorting is turned off.
	const sortedColumn = computed(() => (enabled.value ? selectedColumn.value : null));
	// The direction the sorted column is sorted in.
	const sortDirection = ref(state.value?.sort?.direction ?? sortDirections.ASCENDING);

	// The server's sort, ignored whenever table sorting is off.
	const serverSort = computed(() => {
		return enabled.value && isServerMode.value ? state.value?.sort : null;
	});

	// The column used for sort indicators and status text.
	const activeSortedColumn = computed(
		() => serverSort.value?.column ?? (isServerMode.value ? null : sortedColumn.value),
	);

	// The direction used for sort indicators and status text.
	const activeSortDirection = computed(
		() =>
			serverSort.value?.direction ??
			(isServerMode.value ? sortDirections.ASCENDING : sortDirection.value),
	);

	// Whether the current sort is ascending.
	const isAscending = computed(() => activeSortDirection.value === sortDirections.ASCENDING);

	// Our filtered rows, sorted by any currently defined sort.
	const sortedRows = computed(() => {
		if (isServerMode.value) {
			return filteredRows.value;
		}

		if (sortedColumn.value === null) {
			return filteredRows.value;
		}

		return sortByProperty(
			filteredRows.value,
			`content.${sortedColumn.value}.configuration.sortable`,
			{ ascending: isAscending.value },
		);
	});

	/**
	 * Sort the given column key. Sorting a new column starts ascending; sorting
	 * the already-sorted column reverses the direction.
	 *
	 * @param  {string}  columnKey
	 *     The key of the column to sort.
	 */
	function sortColumn(columnKey) {
		if (!enabled.value) {
			return;
		}

		if (!isNonEmptyString(columnKey)) {
			return;
		}

		if (!Object.hasOwn(columnDefinitions.value, columnKey)) {
			return;
		}

		if (activeSortedColumn.value === columnKey) {
			sortDirection.value = isAscending.value
				? sortDirections.DESCENDING
				: sortDirections.ASCENDING;

			updateServerState();

			return;
		}

		selectedColumn.value = columnKey;
		sortDirection.value = sortDirections.ASCENDING;

		updateServerState();
	}

	/**
	 * Report a table-driven sort change through the controlled server state.
	 */
	function updateServerState() {
		if (!isServerMode.value) {
			return;
		}

		// The controlled state whose sort and page will be updated together.
		const currentState = state.value ?? {};

		// The sort to request from the server, or none when sorting is off.
		const nextSort =
			sortedColumn.value === null
				? null
				: {
						column: sortedColumn.value,
						direction: sortDirection.value,
						field: getSortField(sortedColumn.value),
					};

		state.value = { ...currentState, page: 1, sort: nextSort };
	}

	// Match local sort refs to externally controlled server changes. When the
	// server sort has no field or a different one, including after the sorted
	// column's sortSource changes, write that column's field back to state when
	// sorting is on.
	watch(
		[
			() => state.value?.sort,
			() => {
				// The key of the column the server sort names.
				const columnKey = state.value?.sort?.column;

				return columnKey ? getSortField(columnKey) : null;
			},
			() => enabled.value,
		],
		([sort, field]) => {
			if (!isServerMode.value) {
				return;
			}

			selectedColumn.value = sort?.column ?? null;
			sortDirection.value = sort?.direction ?? sortDirections.ASCENDING;

			if (!enabled.value || !sort?.column || sort.field === field) {
				return;
			}

			state.value = {
				...state.value,
				sort: { ...sort, field },
			};
		},
		{ deep: true, immediate: true },
	);

	/**
	 * Get the field the server should sort by for a column: the column's
	 * `sortSource` path when it is a string, or the column key otherwise. A
	 * `sortSource` callback only supplies values for client sorting, so it also
	 * falls back to the column key.
	 *
	 * @param  {string}  columnKey
	 *     The key of the column being sorted.
	 *
	 * @returns  {string}
	 *     The field to send to the server.
	 */
	function getSortField(columnKey) {
		// The column's sort source, which may be a path or a callback.
		const sortSource = columnDefinitions.value[columnKey]?.sortSource;

		return isNonEmptyString(sortSource) ? sortSource : columnKey;
	}

	/**
	 * The `aria-sort` value for a column: its sort direction when it is the
	 * sorted column, or null otherwise.
	 *
	 * @param  {string}  columnKey
	 *     The key of the column to check.
	 *
	 * @returns  {string|null}
	 *     The active sort direction, or null for another column.
	 */
	function getColumnSortDirection(columnKey) {
		return columnKey === activeSortedColumn.value ? activeSortDirection.value : null;
	}

	/**
	 * The icon for a sortable column's heading: a two-way arrow until the
	 * column is sorted, then an arrow for the sort direction.
	 *
	 * @param  {string}  columnKey
	 *     The key of the column to check.
	 *
	 * @returns  {string}
	 *     The name of the icon to show in the heading.
	 */
	function getSortIcon(columnKey) {
		if (activeSortedColumn.value !== columnKey) {
			return "icon-arrow-up-down";
		}

		return isAscending.value ? "icon-arrow-down" : "icon-arrow-up";
	}

	return {
		getColumnSortDirection,
		getSortIcon,
		isAscending,
		sortColumn,
		sortDirection,
		sortedColumn,
		sortedRows,
	};
}
