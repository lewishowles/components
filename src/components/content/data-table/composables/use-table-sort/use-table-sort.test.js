import { describe, expect, test } from "vite-plus/test";
import { nextTick, ref, toRaw } from "vue";
import useTableSort, { sortDirections } from "./use-table-sort.js";

/**
 * Build an internal row in the shape the table uses, holding sortable content
 * for each column.
 *
 * @param  {object}  values
 *     A map of column key to that column's sortable content.
 *
 * @returns  {object}
 *     An internal row with sortable content for each supplied column.
 */
function createRow(values) {
	const content = {};

	for (const [columnKey, sortable] of Object.entries(values)) {
		content[columnKey] = { configuration: { sortable } };
	}

	return { content };
}

/**
 * Instantiate the composable with reactive inputs for a test.
 *
 * @param  {object}  options
 *     Test inputs.
 * @param  {object[]}  options.rows
 *     The filtered rows to sort.
 * @param  {object}  options.columns
 *     The column definitions.
 * @param  {boolean}  options.enabled
 *     Whether sorting is enabled.
 * @param  {boolean}  options.serverMode
 *     Whether server mode is active.
 * @param  {object|null}  options.stateValue
 *     The initial controlled server state.
 *
 * @returns  {object}
 *     Reactive test inputs and the table's sorting state and actions.
 */
function createComposable({
	rows = [],
	columns = { name: { label: "Name" } },
	enabled = true,
	serverMode = false,
	stateValue = null,
} = {}) {
	const filteredRows = ref(rows);
	const columnDefinitions = ref(columns);
	const sortingEnabled = ref(enabled);
	const isServerMode = ref(serverMode);
	const state = ref(stateValue);

	return {
		columnDefinitions,
		filteredRows,
		sortingEnabled,
		state,
		...useTableSort(filteredRows, columnDefinitions, {
			enabled: sortingEnabled,
			isServerMode,
			state,
		}),
	};
}

describe("useTableSort", () => {
	describe("Initialisation", () => {
		test("Returns the expected shape", () => {
			const instance = createComposable();

			for (const key of [
				"getColumnSortDirection",
				"getSortIcon",
				"isAscending",
				"sortColumn",
				"sortDirection",
				"sortedColumn",
				"sortedRows",
			]) {
				expect(instance).toHaveProperty(key);
			}
		});

		test("Starts unsorted and ascending", () => {
			const { isAscending, sortDirection, sortedColumn } = createComposable();

			expect(sortedColumn.value).toBeNull();
			expect(sortDirection.value).toBe(sortDirections.ASCENDING);
			expect(isAscending.value).toBe(true);
		});

		test("Returns the filtered rows untouched when unsorted", () => {
			const rows = [createRow({ name: "b" }), createRow({ name: "a" })];
			const { sortedRows } = createComposable({ rows });

			expect(sortedRows.value).toEqual(rows);
		});

		test("Ignores an initial client sort while sorting is disabled", () => {
			const rows = [createRow({ name: "zulu" }), createRow({ name: "alpha" })];

			const { getColumnSortDirection, getSortIcon, sortedColumn, sortedRows } = createComposable({
				enabled: false,
				rows,
				stateValue: { sort: { column: "name", direction: sortDirections.ASCENDING } },
			});

			expect(sortedColumn.value).toBeNull();
			expect(sortedRows.value).toEqual(rows);
			expect(getColumnSortDirection("name")).toBeNull();
			expect(getSortIcon("name")).toBe("icon-arrow-up-down");
		});
	});

	describe("sortColumn", () => {
		test("Sorts a new column ascending", () => {
			const { sortColumn, sortDirection, sortedColumn } = createComposable();

			sortColumn("name");

			expect(sortedColumn.value).toBe("name");
			expect(sortDirection.value).toBe(sortDirections.ASCENDING);
		});

		test("Reverses direction when sorting the same column again", () => {
			const { sortColumn, sortDirection } = createComposable();

			sortColumn("name");
			sortColumn("name");

			expect(sortDirection.value).toBe(sortDirections.DESCENDING);
		});

		test("Ignores an empty column key", () => {
			const { sortColumn, sortedColumn } = createComposable();

			sortColumn("");

			expect(sortedColumn.value).toBeNull();
		});

		test("Ignores a column key that is not defined", () => {
			const { sortColumn, sortedColumn } = createComposable();

			sortColumn("unknown");

			expect(sortedColumn.value).toBeNull();
		});

		test("Ignores sort requests while sorting is disabled", () => {
			const { sortColumn, sortedColumn, sortingEnabled } = createComposable({ enabled: false });

			sortColumn("name");

			expect(sortedColumn.value).toBeNull();

			sortingEnabled.value = true;
			expect(sortedColumn.value).toBeNull();
		});
	});

	describe("Server state", () => {
		test("Preserves the externally controlled page when server sort changes", async () => {
			const { state } = createComposable({
				serverMode: true,
				stateValue: { page: 2, sort: null },
			});

			state.value = {
				page: 3,
				sort: { column: "name", direction: sortDirections.DESCENDING },
			};
			await nextTick();

			expect(state.value).toEqual({
				page: 3,
				sort: { column: "name", direction: sortDirections.DESCENDING, field: "name" },
			});
		});

		test("Resets the controlled page when the table changes server sort", () => {
			const { sortColumn, state } = createComposable({
				serverMode: true,
				stateValue: { page: 3, sort: null },
			});

			sortColumn("name");

			expect(state.value).toEqual({
				page: 1,
				sort: { column: "name", direction: sortDirections.ASCENDING, field: "name" },
			});
		});

		test("Uses a string sort source for both server directions", () => {
			const { sortColumn, state } = createComposable({
				columns: { team: { sortSource: "team.name" } },
				serverMode: true,
				stateValue: { page: 3, sort: null },
			});

			sortColumn("team");
			expect(state.value.sort).toEqual({
				column: "team",
				direction: sortDirections.ASCENDING,
				field: "team.name",
			});

			sortColumn("team");
			expect(state.value.sort).toEqual({
				column: "team",
				direction: sortDirections.DESCENDING,
				field: "team.name",
			});
		});

		test("Falls back to the column key for callback sort sources", () => {
			const { sortColumn, state } = createComposable({
				columns: { team: { sortSource: (row) => row.team.name } },
				serverMode: true,
			});

			sortColumn("team");

			expect(state.value.sort.field).toBe("team");
		});

		test("Corrects an initial server field without resetting the page", async () => {
			const { state } = createComposable({
				columns: { team: { sortSource: "team.name" } },
				serverMode: true,
				stateValue: {
					page: 4,
					sort: { column: "team", direction: sortDirections.DESCENDING, field: "wrong" },
				},
			});

			await nextTick();

			expect(state.value).toEqual({
				page: 4,
				sort: {
					column: "team",
					direction: sortDirections.DESCENDING,
					field: "team.name",
				},
			});
		});

		test("Leaves an already matching external field unchanged", async () => {
			const initialState = {
				page: 4,
				sort: {
					column: "team",
					direction: sortDirections.ASCENDING,
					field: "team.name",
				},
			};

			const { state } = createComposable({
				columns: { team: { sortSource: "team.name" } },
				serverMode: true,
				stateValue: initialState,
			});

			await nextTick();

			expect(toRaw(state.value)).toBe(initialState);
		});

		test("Updates the server field when the sorted column's sort source changes", async () => {
			const { columnDefinitions, state } = createComposable({
				columns: { team: { sortSource: "team.name" } },
				serverMode: true,
				stateValue: {
					page: 4,
					sort: {
						column: "team",
						direction: sortDirections.DESCENDING,
						field: "team.name",
					},
				},
			});

			columnDefinitions.value = { team: { sortSource: "team.slug" } };
			await nextTick();

			expect(state.value).toEqual({
				page: 4,
				sort: {
					column: "team",
					direction: sortDirections.DESCENDING,
					field: "team.slug",
				},
			});
		});

		test("Ignores server sort state and controls while sorting is disabled", async () => {
			const initialState = {
				page: 3,
				sort: { column: "name", direction: sortDirections.DESCENDING },
			};

			const { getColumnSortDirection, sortColumn, sortedColumn, state } = createComposable({
				enabled: false,
				serverMode: true,
				stateValue: initialState,
			});

			sortColumn("name");
			await nextTick();

			expect(toRaw(state.value)).toBe(initialState);

			// The external state supplied while sorting stays disabled.
			const nextState = {
				...initialState,
				sort: { column: "name", direction: sortDirections.ASCENDING },
			};

			state.value = nextState;
			await nextTick();

			expect(sortedColumn.value).toBeNull();
			expect(getColumnSortDirection("name")).toBeNull();
			expect(toRaw(state.value)).toBe(nextState);
		});

		test("Adds the server field when sorting is enabled again", async () => {
			const { sortingEnabled, state } = createComposable({
				columns: { team: { sortSource: "team.name" } },
				enabled: false,
				serverMode: true,
				stateValue: {
					page: 3,
					sort: { column: "team", direction: sortDirections.DESCENDING },
				},
			});

			sortingEnabled.value = true;
			await nextTick();

			expect(state.value).toEqual({
				page: 3,
				sort: {
					column: "team",
					direction: sortDirections.DESCENDING,
					field: "team.name",
				},
			});
		});
	});

	describe("sortedRows", () => {
		test("Sorts rows by the column's sortable content ascending", () => {
			const rows = [
				createRow({ name: "charlie" }),
				createRow({ name: "alice" }),
				createRow({ name: "bob" }),
			];

			const { sortColumn, sortedRows } = createComposable({ rows });

			sortColumn("name");

			expect(sortedRows.value.map((row) => row.content.name.configuration.sortable)).toEqual([
				"alice",
				"bob",
				"charlie",
			]);
		});

		test("Sorts descending when the direction is reversed", () => {
			const rows = [createRow({ name: "alice" }), createRow({ name: "bob" })];
			const { sortColumn, sortedRows } = createComposable({ rows });

			sortColumn("name");
			sortColumn("name");

			expect(sortedRows.value.map((row) => row.content.name.configuration.sortable)).toEqual([
				"bob",
				"alice",
			]);
		});
	});

	describe("Sort indicators", () => {
		test("getColumnSortDirection reflects the sorted column and direction", () => {
			const { getColumnSortDirection, sortColumn } = createComposable();

			expect(getColumnSortDirection("name")).toBeNull();

			sortColumn("name");
			expect(getColumnSortDirection("name")).toBe("ascending");

			sortColumn("name");
			expect(getColumnSortDirection("name")).toBe("descending");
		});

		test("getSortIcon shows a neutral icon until a column is sorted", () => {
			const { getSortIcon, sortColumn } = createComposable({
				columns: { name: { label: "Name" }, team: { label: "Team" } },
			});

			expect(getSortIcon("name")).toBe("icon-arrow-up-down");
			expect(getSortIcon("team")).toBe("icon-arrow-up-down");

			sortColumn("name");
			expect(getSortIcon("name")).toBe("icon-arrow-down");
			expect(getSortIcon("team")).toBe("icon-arrow-up-down");

			sortColumn("name");
			expect(getSortIcon("name")).toBe("icon-arrow-up");

			sortColumn("team");
			expect(getSortIcon("name")).toBe("icon-arrow-up-down");
			expect(getSortIcon("team")).toBe("icon-arrow-down");
		});
	});
});
