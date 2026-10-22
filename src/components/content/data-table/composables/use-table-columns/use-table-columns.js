import { computed, ref, toValue, watch } from "vue";
import { cn } from "@/utilities/cn.js";
import { getPathValue, isNonEmptyObject, keys } from "@lewishowles/helpers/object";
import { isNonEmptyArray } from "@lewishowles/helpers/array";
import { isNonEmptyString } from "@lewishowles/helpers/string";
import { useStorage } from "@vueuse/core";

/**
 * Manage columns for the data table: the column definitions derived from the
 * user's configuration, which columns are visible, and the table density.
 *
 * @param  {object}  options
 *     The inputs used to build the table.
 * @param  {object}  options.columns
 *     A ref of the user's column configuration.
 * @param  {string|Ref<string>|Function}  options.name
 *     The table's name as a plain value, ref, or getter. It identifies where
 *     column visibility is stored. Without a name, visibility is not stored.
 * @param  {object}  options.headingClasses
 *     A ref of the table-level heading classes.
 * @param  {object}  options.cellClasses
 *     A ref of the table-level cell classes.
 * @param  {object}  options.haveActionsSlot
 *     A ref of whether the consumer declared an #actions slot.
 *
 * @returns  {object}
 *     The column definitions, visibility, density, and class helpers.
 */
export default function useTableColumns({
	columns,
	name,
	headingClasses,
	cellClasses,
	haveActionsSlot,
}) {
	// Our user-selected table density from the fragment component.
	const tableDensity = ref(null);
	// Density choices received from the control, so this composable doesn't
	// need to know which densities exist. Custom label slots use them.
	const tableDensityOptions = ref([]);
	// Our user-selected column visibility.
	const columnVisibility = ref({});

	// The stored visibility preference for the current table name. A new name
	// uses a different storage key, so this ref changes with the name.
	let userColumnVisibility = ref({});

	// Switch to the matching stored column-visibility preference whenever the
	// table name changes.
	watch(
		() => toValue(name),
		(currentName) => {
			userColumnVisibility = isNonEmptyString(currentName)
				? useStorage(`data-table:${currentName}:columns`, {})
				: ref({});

			initialiseColumnVisibility();
		},
		{ immediate: true },
	);

	// Our table spacing, based on our current density.
	const tableSpacingClasses = computed(() => {
		switch (tableDensity.value) {
			case "compact":
				return "py-2";
			case "standard":
				return "py-3";
			default:
				return "py-4";
		}
	});

	// Keep headings readable in narrow containers by default.
	const baseHeadingClasses = computed(() => cn("min-w-32", headingClasses.value));
	// Keep cells readable in narrow containers by default.
	const baseCellClasses = computed(() => cn("min-w-32", cellClasses.value));

	// The configured columns the table can show. A column hidden by
	// configuration is left out, while one hidden by the user's preference
	// stays, marked as hidden, so its visibility checkbox can turn it back on.
	const columnDefinitions = computed(() => {
		// Definitions used to render headings, cells, and column controls.
		const definitions = {};

		for (const columnKey of keys(columns.value)) {
			// The user's settings for this column, if any.
			const userConfiguration = columns.value[columnKey] || {};
			// A configured hidden column is absent from the table and controls.
			const hiddenByConfiguration = getPathValue(userConfiguration, "hidden") === true;

			if (hiddenByConfiguration) {
				continue;
			}

			// Whether the saved preference hides this configurable column.
			const hiddenByPreference = columnVisibility.value[columnKey] === false;

			definitions[columnKey] = {
				label: columnKey,
				first: false,
				last: false,
				sortable: true,
				tabularNums: false,
				visible: !hiddenByPreference,
				...userConfiguration,
			};
		}

		// An explicit `actions` entry prevents an automatic column, even when
		// that entry is hidden from the table.
		const haveConfiguredActionsColumn =
			isNonEmptyObject(columns.value) &&
			Object.prototype.hasOwnProperty.call(columns.value, "actions");

		// Add an actions column for a slot without a configured column, so
		// users don't have to repeat its fixed settings on every table.
		if (haveActionsSlot.value && !haveConfiguredActionsColumn) {
			definitions.actions = {
				label: "Actions",
				visuallyHiddenHeading: true,
				first: false,
				last: false,
				sortable: false,
				tabularNums: false,
				visible: true,
				configurable: false,
				columnClasses: "w-px min-w-0",
			};
		}

		// Mark the first and last remaining columns after hiding or reordering.
		const columnKeys = keys(definitions);

		if (columnKeys.length > 0) {
			definitions[columnKeys[0]].first = true;
			definitions[columnKeys[columnKeys.length - 1]].last = true;
		}

		return definitions;
	});

	// Our column definitions, limited to those that are visible.
	const visibleColumnDefinitions = computed(() => {
		return keys(columnDefinitions.value).reduce((definitions, columnKey) => {
			// The column to keep when it is visible.
			const column = columnDefinitions.value[columnKey];

			if (column.visible) {
				definitions[columnKey] = column;
			}

			return definitions;
		}, {});
	});

	// Store column visibility when users change the table configuration.
	watch(
		columnVisibility,
		() => {
			userColumnVisibility.value = columnVisibility.value;
		},
		{ deep: true },
	);

	/**
	 * Initialise column visibility based on any stored values.
	 */
	function initialiseColumnVisibility() {
		if (!isNonEmptyObject(columns.value)) {
			return;
		}

		// The initial visibility state for configured columns.
		const visibility = {};

		for (const columnKey of keys(columns.value)) {
			// The user's settings for this column, if any.
			const userConfiguration = columns.value[columnKey] || {};
			// A configured hidden column has no visibility choice.
			const hiddenByConfiguration = getPathValue(userConfiguration, "hidden") === true;

			if (hiddenByConfiguration) {
				continue;
			}

			visibility[columnKey] = true;

			if (Object.hasOwn(userColumnVisibility.value, columnKey)) {
				visibility[columnKey] = userColumnVisibility.value[columnKey];
			}
		}

		columnVisibility.value = visibility;
		userColumnVisibility.value = visibility;
	}

	/**
	 * Merge table-level and column-level heading classes, with column-level
	 * classes taking precedence.
	 *
	 * @param  {object}  column
	 *     The column definition.
	 *
	 * @returns  {string}
	 *     The merged classes for the column heading.
	 */
	function getHeadingClasses(column) {
		return cn(baseHeadingClasses.value, column.columnClasses, column.headingClasses);
	}

	/**
	 * Merge the table cell classes, primary cell emphasis, and column classes
	 * in that order. A primary cell keeps its emphasis over table-level
	 * classes, while its own column classes can replace it.
	 *
	 * @param  {object}  column
	 *     The column definition.
	 *
	 * @returns  {string}
	 *     The merged classes for the column cells.
	 */
	function getCellClasses(column) {
		return cn(
			tableSpacingClasses.value,
			baseCellClasses.value,
			column.primary ? "text-content-strong font-semibold" : null,
			column.columnClasses,
			column.cellClasses,
		);
	}

	/**
	 * Retrieve the label for the given column key from the column definitions.
	 *
	 * @param  {string}  columnKey
	 *     The column key to retrieve the label for.
	 *
	 * @returns  {string|undefined}
	 *     The column label when a definition exists.
	 */
	function getColumnLabel(columnKey) {
		return columnDefinitions.value[columnKey]?.label;
	}

	/**
	 * Keep density options for label slots that can be translated.
	 *
	 * @param  {Array}  options
	 *     The available density options.
	 */
	function updateTableDensityOptions(options) {
		if (!isNonEmptyArray(options)) {
			return;
		}

		tableDensityOptions.value = options;
	}

	return {
		columnDefinitions,
		columnVisibility,
		getCellClasses,
		getColumnLabel,
		getHeadingClasses,
		tableDensity,
		tableDensityOptions,
		updateTableDensityOptions,
		visibleColumnDefinitions,
	};
}
