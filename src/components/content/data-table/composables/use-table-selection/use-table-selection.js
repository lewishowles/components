import { computed, ref, shallowRef, watch } from "vue";
import { arrayLength, isNonEmptyArray } from "@lewishowles/helpers/array";
import { isEqual } from "@lewishowles/helpers/general";
import { getPathValue } from "@lewishowles/helpers/object";
import { getRawRow, getRowId } from "@/components/content/data-table/utilities/row.js";

/**
 * Manage row selection for the data table: which rows are selected, the
 * select-all state, the selection counts, and the action to toggle every row.
 * The table's `v-model` and its selection controls are kept in sync through the
 * raw data of the selected rows.
 *
 * @param  {object}  internalData
 *     A ref of the table's internalised rows.
 * @param  {object}  filteredRows
 *     A ref of the rows currently visible after any search.
 * @param  {object}  selection
 *     The table's `v-model` ref containing the raw selected rows.
 * @param  {object}  enableSelection
 *     A ref reflecting whether selection is enabled.
 * @param  {object}  options
 *     Mode-specific selection options.
 * @param  {object}  options.isServerMode
 *     A ref reflecting whether rows are externally controlled.
 * @param  {object}  options.rowKey
 *     A ref containing the raw row property path used as stable identity.
 *
 * @returns  {object}
 *     The selected rows, counts, checkbox state, and selection action.
 */
export default function useTableSelection(
	internalData,
	filteredRows,
	selection,
	enableSelection,
	options = {},
) {
	// Whether selection uses stable server keys and which raw field holds them.
	const { isServerMode = ref(false), rowKey = ref("id") } = options;
	// The internal row IDs bound to selection checkboxes.
	const selectedRowIds = ref([]);
	// The selected server rows, keyed by stable identity.
	const selectedRowsByKey = shallowRef(new Map());
	// Our checkbox that visually determines whether all rows are selected, and
	// allows the user to toggle state globally.
	const selectAllRows = ref(false);

	/**
	 * Get a stable selection key from a raw row.
	 *
	 * @param  {object}  rawRow
	 *     The row data provided to the table.
	 *
	 * @returns  {string|number|null}
	 *     The configured raw key, or null when it is missing.
	 */
	function getRawSelectionKey(rawRow) {
		// The raw field whose value identifies this selected row.
		const key = getPathValue(rawRow, rowKey.value, null);

		return key === null || key === undefined ? null : key;
	}

	/**
	 * Identify an internal row for selection. Server rows use the raw key
	 * because normalising a page regenerates internal row IDs.
	 *
	 * @param  {object}  row
	 *     The standardised row data.
	 *
	 * @returns  {string|number|null}
	 *     The stable raw key or the row's internal ID.
	 */
	function getSelectionKey(row) {
		if (isServerMode.value) {
			// The stable key carried by the original server row.
			const rowKeyValue = getRawSelectionKey(getRawRow(row));

			if (rowKeyValue !== null) {
				return rowKeyValue;
			}
		}

		return getRowId(row);
	}

	/**
	 * Update selected row IDs only when their values have changed.
	 *
	 * @param  {string[]}  rowIds
	 *     The next selected internal row IDs.
	 */
	function setSelectedRowIds(rowIds) {
		if (isEqual(selectedRowIds.value, rowIds)) {
			return;
		}

		selectedRowIds.value = rowIds;
	}

	/**
	 * Restore checkbox state for the current rows from stable selection keys.
	 *
	 * @param  {object[]}  rows
	 *     The current standardised rows.
	 */
	function restoreCurrentPageCheckboxes(rows) {
		if (!isServerMode.value) {
			// The raw keys already selected through the table's model.
			const selectedKeys = new Set(
				(isNonEmptyArray(selection.value) ? selection.value : [])
					.map((row) => getRawSelectionKey(row))
					.filter((key) => key !== null),
			);

			// The current page's internal IDs that match the selected raw rows.
			const rowIds = rows
				.filter((row) => selectedKeys.has(getRawSelectionKey(getRawRow(row))))
				.map((row) => getRowId(row));

			setSelectedRowIds(rowIds);

			return;
		}

		// The selected server rows, updated with current page instances.
		const nextSelectedRows = new Map(selectedRowsByKey.value);

		// Whether a selected row's raw data changed on this page.
		let selectedRowsChanged = false;

		for (const row of rows) {
			// The stable identity used across server pages.
			const key = getSelectionKey(row);
			// The current raw data for this server row.
			const rawRow = getRawRow(row);

			if (nextSelectedRows.has(key) && nextSelectedRows.get(key) !== rawRow) {
				nextSelectedRows.set(key, rawRow);

				selectedRowsChanged = true;
			}
		}

		if (selectedRowsChanged) {
			selectedRowsByKey.value = nextSelectedRows;
		}

		setSelectedRowIds(
			rows.filter((row) => nextSelectedRows.has(getSelectionKey(row))).map((row) => getRowId(row)),
		);
	}

	// The raw rows that correspond to our `selectedRowIds`.
	const selectedRows = computed(() => {
		if (enableSelection.value !== true) {
			return [];
		}

		if (isServerMode.value) {
			return [...selectedRowsByKey.value.values()];
		}

		// The internal rows whose checkboxes are currently selected.
		const internalRows = internalData.value.filter((row) =>
			selectedRowIds.value.includes(getRowId(row)),
		);

		if (!isNonEmptyArray(internalRows)) {
			return [];
		}

		return internalRows.map((row) => getRawRow(row));
	});

	// The number of rows currently selected.
	const selectedRowCount = computed(() => {
		if (isServerMode.value) {
			return selectedRowsByKey.value.size;
		}

		return arrayLength(selectedRowIds.value);
	});

	// The number of selected rows in the current server page.
	const visibleSelectedRowCount = computed(() => {
		if (!isServerMode.value) {
			return selectedRowCount.value;
		}

		return filteredRows.value.filter((row) => selectedRowsByKey.value.has(getSelectionKey(row)))
			.length;
	});

	// Whether every visible row is selected.
	const areAllRowsSelected = computed(() => {
		if (isServerMode.value) {
			return (
				arrayLength(filteredRows.value) > 0 &&
				visibleSelectedRowCount.value === arrayLength(filteredRows.value)
			);
		}

		return selectedRowCount.value === arrayLength(filteredRows.value);
	});

	// Whether some rows are selected, but not every row matching the current
	// search.
	const selectAllIndeterminate = computed(
		() =>
			(isServerMode.value ? visibleSelectedRowCount.value : selectedRowCount.value) > 0 &&
			!areAllRowsSelected.value,
	);

	/**
	 * Apply checkbox changes from the current server page without changing
	 * selections on other pages.
	 *
	 * @param  {string[]}  rowIds
	 *     The selected internal row IDs.
	 */
	function updateSelectedRowsFromCurrentPage(rowIds) {
		if (!isServerMode.value) {
			return;
		}

		// The checked internal IDs on the current server page.
		const selectedIds = new Set(rowIds);
		// Keep selections from other server pages while changing this page.
		const nextSelectedRows = new Map(selectedRowsByKey.value);

		for (const row of internalData.value) {
			// The stable key used to retain selection across pages.
			const key = getSelectionKey(row);

			if (selectedIds.has(getRowId(row))) {
				nextSelectedRows.set(key, getRawRow(row));
			} else {
				nextSelectedRows.delete(key);
			}
		}

		selectedRowsByKey.value = nextSelectedRows;
	}

	// Carry checkbox changes into the selected server rows.
	watch(selectedRowIds, updateSelectedRowsFromCurrentPage);

	/**
	 * Replace server selection with the valid keyed rows from the model.
	 *
	 * @param  {object[]|undefined}  modelSelection
	 *     The externally provided selected rows.
	 */
	function updateSelectedServerRows(modelSelection) {
		// Only rows with valid stable keys can remain selected in server mode.
		const nextSelectedRows = new Map();

		for (const row of isNonEmptyArray(modelSelection) ? modelSelection : []) {
			// The stable identity of this externally selected row.
			const key = getRawSelectionKey(row);

			if (key !== null) {
				nextSelectedRows.set(key, row);
			}
		}

		// With nothing selected and an empty or missing model, the two already
		// agree. Replacing the map here would send the parent an empty
		// selection it didn't ask for.
		if (nextSelectedRows.size === 0 && selectedRowsByKey.value.size === 0) {
			return;
		}

		selectedRowsByKey.value = nextSelectedRows;
	}

	// When the selected rows change, update our model value.
	watch(selectedRows, (nextSelectedRows) => {
		if (enableSelection.value !== true) {
			return;
		}

		selection.value = nextSelectedRows;

		if (!isNonEmptyArray(nextSelectedRows)) {
			if (selectAllRows.value === true) {
				selectAllRows.value = false;
			}
		}
	});

	// Apply initial and later external model values to checkbox state. A value
	// that matches the rows the table already holds, such as the table's own
	// update or a parent passing it straight back, is skipped so the two
	// selection watchers can't loop.
	watch(
		selection,
		(modelSelection) => {
			if (isEqual(modelSelection, selectedRows.value)) {
				return;
			}

			if (isServerMode.value) {
				updateSelectedServerRows(modelSelection);
			}

			restoreCurrentPageCheckboxes(internalData.value);
		},
		{ immediate: true },
	);

	// Restore checkbox state when the current page's rows change.
	watch(internalData, restoreCurrentPageCheckboxes, { immediate: true });

	// If all rows are now selected, and `selectAllRows` is not, we check it. If
	// not all rows are selected, but `selectAllRows` is, we uncheck it.
	watch([selectedRowIds, selectedRowsByKey, filteredRows], () => {
		if (areAllRowsSelected.value && !selectAllRows.value) {
			selectAllRows.value = true;
		} else if (!areAllRowsSelected.value && selectAllRows.value) {
			selectAllRows.value = false;
		}
	});

	/**
	 * Select or deselect rows when the select-all control changes. Selecting
	 * picks every row that matches the current search, across all pages, and
	 * deselecting clears the whole selection. In server mode, both only affect
	 * the current page. The checkbox's own state only shows whether every row
	 * is selected, so the request to change them all is handled here.
	 */
	function toggleAllRows() {
		if (isServerMode.value) {
			// The current page's rows affected by the select-all control.
			const visibleRowIds = filteredRows.value.map((row) => getRowId(row));

			if (selectAllRows.value) {
				selectedRowIds.value = [...new Set([...selectedRowIds.value, ...visibleRowIds])];
			} else {
				selectedRowIds.value = selectedRowIds.value.filter(
					(rowId) => !visibleRowIds.includes(rowId),
				);
			}

			return;
		}

		if (selectAllRows.value) {
			selectedRowIds.value = filteredRows.value.map((row) => getRowId(row));
		} else {
			selectedRowIds.value = [];
		}
	}

	return {
		areAllRowsSelected,
		selectAllIndeterminate,
		selectAllRows,
		selectedRowCount,
		selectedRowIds,
		toggleAllRows,
	};
}
