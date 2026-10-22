import { createDeepMount } from "@lewishowles/testing/vue";
import { afterEach, describe, expect, test, vi } from "vite-plus/test";
import { defineComponent, h, nextTick, provide, ref } from "vue";

import UiButton from "@/components/interaction/ui-button/ui-button.vue";
import DataTableTable from "./data-table-table.vue";

// A row as the user passes it to data-table.
const sampleRow = { id: "123", title: "Toy Story", release_year: "1995" };

/**
 * Give a raw row the fields that the table's data composable normally supplies.
 *
 * @param  {object}  raw
 *     The original row passed by a consumer.
 * @param  {object}  cells
 *     The column keys and display values to render.
 *
 * @returns  {object}
 *     A row with the fields the table fragment expects.
 */
function makeRow(raw, cells = raw) {
	return {
		configuration: { id: raw.id ?? "row-1" },
		content: Object.fromEntries(Object.entries(cells).map(([key, content]) => [key, { content }])),
		raw,
	};
}

/**
 * Give a table heading the column settings its template reads.
 *
 * @param  {string}  label
 *     The text used when no heading slot is provided.
 * @param  {object}  options
 *     Column settings that differ from the default.
 *
 * @returns  {object}
 *     The heading settings used by the table fragment.
 */
function makeColumn(label, options = {}) {
	return { label, first: true, last: true, sortable: true, ...options };
}

/**
 * Provide the fragment's table state without mounting its parent component.
 *
 * @param  {object}  options
 *     State overrides and user slots for the test.
 *
 * @returns  {object}
 *     The table state, the mounted test host, and the fragment inside it.
 */
function mountTable(options = {}) {
	const context = {
		visibleColumnDefinitions: ref({ title: makeColumn("Title") }),
		paginatedRows: ref([makeRow(sampleRow)]),
		haveTableContent: ref(true),
		enableSort: ref(true),
		enableSelection: ref(false),
		narrowLayout: ref("cards"),
		rowLink: ref(null),
		sortedColumn: ref(null),
		isAscending: ref(true),
		isLoading: ref(false),
		haveError: ref(false),
		error: ref(null),
		errorMessage: ref("Unable to load data."),
		overflowLabel: ref(null),
		selectAllIndeterminate: ref(false),
		stateRowColumnCount: ref(1),
		selectAllRows: ref(false),
		selectedRowIds: ref([]),
		...options.context,
	};

	context.getColumnLabel = (key) => context.visibleColumnDefinitions.value[key]?.label;

	context.getColumnSortDirection = (key) => {
		if (!context.enableSort.value || context.sortedColumn.value !== key) {
			return null;
		}

		return context.isAscending.value ? "ascending" : "descending";
	};

	context.getHeadingClasses = options.context?.getHeadingClasses ?? (() => "");
	context.getCellClasses = options.context?.getCellClasses ?? (() => "");

	// Gives each sortable test column a different icon, so tests can check
	// that each heading's button shows its own icon.
	context.getSortIcon = (key) => ({ title: "icon-arrow-down", team: "icon-arrow-up" })[key];

	context.sortColumn = vi.fn((key) => {
		if (context.sortedColumn.value === key) {
			context.isAscending.value = !context.isAscending.value;
		} else {
			context.sortedColumn.value = key;
			context.isAscending.value = true;
		}
	});
	context.toggleAllRows = vi.fn();

	// Vue expects named slots passed through h() to be functions.
	const slots = Object.fromEntries(
		Object.entries(options.slots || {}).map(([name, content]) => [
			name,
			typeof content === "function" ? content : () => content,
		]),
	);

	const host = defineComponent({
		/**
		 * Provide table state to the fragment inside a test host.
		 *
		 * @returns  {Function}
		 *     The render function for the table fragment.
		 */
		setup() {
			provide("data-table", context);

			return () => h(DataTableTable, null, slots);
		},
	});

	// The test host that provides table state to the fragment. Unmount it to
	// clean up.
	const hostWrapper = createDeepMount(host)({ global: options.global });
	// The table fragment whose rendered output the tests inspect.
	const wrapper = hostWrapper.getComponent(DataTableTable);

	return { context, hostWrapper, wrapper };
}

describe("data-table-table", () => {
	afterEach(() => {
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
	});

	describe("Render", () => {
		test("lets cell classes replace alignment and side padding", () => {
			const { wrapper } = mountTable({
				context: {
					visibleColumnDefinitions: ref({
						title: makeColumn("Title", { first: false, last: false }),
					}),
					getCellClasses: () => "text-end ps-1 pe-1",
				},
			});

			const classes = wrapper.get('[data-test="data-table-cell"]').classes();

			expect(classes).toEqual(expect.arrayContaining(["text-end", "ps-1", "pe-1"]));

			for (const className of ["text-start", "ps-3", "pe-3"]) {
				expect(classes).not.toContain(className);
			}
		});

		test("lets non-sortable heading classes replace alignment and side padding", () => {
			const { wrapper } = mountTable({
				context: {
					visibleColumnDefinitions: ref({
						title: makeColumn("Title", { first: false, last: false, sortable: false }),
					}),
					getHeadingClasses: () => "text-end ps-1 pe-1 py-2",
				},
			});

			const classes = wrapper.get('[data-test="data-table-heading"]').classes();

			expect(classes).toEqual(expect.arrayContaining(["text-end", "ps-1", "pe-1", "py-2"]));

			for (const className of ["text-start", "ps-3", "pe-3", "py-4"]) {
				expect(classes).not.toContain(className);
			}
		});

		test("lets sortable heading classes replace button alignment and side padding", () => {
			const { wrapper } = mountTable({
				context: {
					visibleColumnDefinitions: ref({
						title: makeColumn("Title", { first: false, last: false }),
					}),
					getHeadingClasses: () => "justify-end ps-1 pe-1 py-2",
				},
			});

			const classes = wrapper.get('[data-test="data-table-sort"]').classes();

			expect(classes).toEqual(expect.arrayContaining(["justify-end", "ps-1", "pe-1", "py-2"]));

			for (const className of ["justify-start", "ps-3", "pe-3", "py-4"]) {
				expect(classes).not.toContain(className);
			}
		});

		describe("Cards", () => {
			test("puts the link in an actions cell before other columns when configured there", () => {
				const { wrapper } = mountTable({
					context: {
						rowLink: ref(() => "/films/123"),
						visibleColumnDefinitions: ref({
							actions: makeColumn("Actions", { last: false }),
							title: makeColumn("Title", { first: false, last: false, primary: true }),
							year: makeColumn("Year", { first: false }),
						}),
					},
				});

				const cells = wrapper.findAll('[data-test="data-table-cell"]');
				const link = wrapper.get('[data-test="data-table-row-link"]');

				expect(cells[0].element.contains(link.element)).toBe(true);
				expect(wrapper.get('[role="rowheader"]').element.contains(link.element)).toBe(false);
			});

			test("puts the link in a non-primary cell and leaves another row unlinked", () => {
				const rows = [sampleRow, { id: "456", title: "Aladdin" }];

				const { wrapper } = mountTable({
					context: {
						paginatedRows: ref(rows.map((row) => makeRow(row, { ...row, year: "1995" }))),
						rowLink: ref((row) => (row.id === "123" ? `/films/${row.id}` : null)),
						visibleColumnDefinitions: ref({
							title: makeColumn("Title", { primary: true, last: false }),
							year: makeColumn("Year", { first: false }),
						}),
					},
				});

				const cards = wrapper.findAll('[data-test="data-table-row"]');
				const link = cards[0].get('[data-test="data-table-row-link"]');

				expect(link.element.tagName).toBe("A");
				expect(link.attributes("href")).toBe("/films/123");
				expect(link.text()).toBe("Toy Story");
				expect(link.get("span").classes()).toContain("sr-only");
				expect(link.classes()).toContain("hidden");
				expect(link.classes()).toContain("@max-xl/data-table:inline");
				expect(link.attributes("row")).toBeUndefined();
				expect(link.attributes("rowindex")).toBeUndefined();
				expect(cards[0].get('[role="rowheader"]').element.contains(link.element)).toBe(false);

				expect(
					cards[0].findAll('[data-test="data-table-cell"]')[1].element.contains(link.element),
				).toBe(true);

				expect(cards[0].findAll(":scope > th, :scope > td")).toHaveLength(
					cards[1].findAll(":scope > th, :scope > td").length,
				);

				expect(cards[1].find('[data-test="data-table-row-link"]').exists()).toBe(false);
			});

			test("puts the link in the row header when it is the only visible column", () => {
				const { wrapper } = mountTable({
					context: {
						rowLink: ref(() => "/films/123"),
						visibleColumnDefinitions: ref({ title: makeColumn("Title", { primary: true }) }),
					},
				});

				const rowHeader = wrapper.get('[role="rowheader"]');
				const link = wrapper.get('[data-test="data-table-row-link"]');

				expect(rowHeader.element.contains(link.element)).toBe(true);
				expect(link.text()).toBe("Toy Story");
			});

			test("uses a row number when no primary column is configured", () => {
				const { wrapper } = mountTable({ context: { rowLink: ref(() => "/films/123") } });

				expect(wrapper.get('[data-test="data-table-row-link"]').text()).toBe("View row 1");
			});

			test("uses the row-link-label slot for custom card content", () => {
				const { wrapper } = mountTable({
					context: { rowLink: ref(() => "/films/123") },
					slots: {
						"row-card": "Custom card",
						"row-link-label": ({ row, rowNumber }) => `Open ${row.title}, row ${rowNumber}`,
					},
				});

				expect(wrapper.get('[data-test="data-table-row-card"]').text()).toContain("Custom card");

				expect(
					wrapper
						.get('[data-test="data-table-row-card"]')
						.element.contains(wrapper.get('[data-test="data-table-row-link"]').element),
				).toBe(true);

				expect(wrapper.get('[data-test="data-table-row-link"]').text()).toBe(
					"Open Toy Story, row 1",
				);
			});

			test("uses a registered RouterLink for a router location", () => {
				const { wrapper } = mountTable({
					context: { rowLink: ref(() => ({ name: "film", params: { id: "123" } })) },
					global: {
						components: {
							RouterLink: {
								name: "RouterLink",
								props: ["to"],
								template: '<a><span data-test="router-link-stub"><slot /></span></a>',
							},
						},
					},
				});

				expect(wrapper.get('[data-test="router-link-stub"]').text()).toBe("View row 1");

				expect(wrapper.getComponent({ name: "RouterLink" }).props("to")).toEqual({
					name: "film",
					params: { id: "123" },
				});
			});

			test("warns and leaves a router location unlinked without RouterLink", () => {
				const warning = vi.spyOn(console, "warn").mockImplementation(() => {});

				const { wrapper } = mountTable({
					context: { rowLink: ref(() => ({ name: "film" })) },
					global: { components: { RouterLink: null } },
				});

				expect(wrapper.find('[data-test="data-table-row-link"]').exists()).toBe(false);
				expect(warning.mock.calls.flat()).toContainEqual(expect.stringContaining("RouterLink"));
			});

			test("gives every table part an explicit role so the card layout keeps table semantics", () => {
				const { wrapper } = mountTable({
					context: {
						enableSelection: ref(true),
						visibleColumnDefinitions: ref({
							title: makeColumn("Title", { primary: true, last: false }),
							year: makeColumn("Year", { first: false, sortable: false }),
						}),
						paginatedRows: ref([makeRow(sampleRow, { title: "Toy Story", year: "1995" })]),
					},
				});

				for (const [selector, role] of [
					["table", "table"],
					["thead, tbody", "rowgroup"],
					["tr", "row"],
					["thead th", "columnheader"],
					["tbody th", "rowheader"],
					["td", "cell"],
				]) {
					for (const element of wrapper.findAll(selector)) {
						expect(element.attributes("role")).toBe(role);
					}
				}
			});

			test.each([
				["loading", "isLoading"],
				["error", "haveError"],
			])("keeps roles on the %s row", (_name, state) => {
				const { wrapper } = mountTable({ context: { [state]: ref(true) } });
				const row = wrapper.get("tbody tr");

				expect(row.attributes("role")).toBe("row");
				expect(row.get("td").attributes("role")).toBe("cell");
			});

			test("keeps the configured label in sortable headings with a custom heading slot", () => {
				const { wrapper } = mountTable({ slots: { title_heading: "Film title" } });
				const heading = wrapper.get('[data-test="data-table-heading"]');

				expect(heading.get('[data-test="data-table-card-heading"]').text()).toBe("Title");
				expect(heading.get('[data-test="data-table-sort"]').text()).toContain("Film title");
			});

			test("shows each configured column label in cards, ignoring custom heading content, hidden from screen readers", () => {
				const { wrapper } = mountTable({
					context: {
						enableSelection: ref(true),
						visibleColumnDefinitions: ref({
							title: makeColumn("Title", { primary: true, last: false }),
							year: makeColumn("Release year", { first: false, sortable: false }),
						}),
						paginatedRows: ref([makeRow(sampleRow, { title: "Toy Story", year: "1995" })]),
					},
					slots: { title_heading: "Film title", year_heading: "Film year" },
				});

				const labels = wrapper.findAll('[data-test="data-table-field-label"]');

				expect(labels.map((label) => label.text())).toEqual(["Title", "Release year"]);
				expect(labels.every((label) => label.attributes("aria-hidden") === "true")).toBe(true);
			});

			test("omits an empty card label while keeping its value", () => {
				const { wrapper } = mountTable({
					context: {
						visibleColumnDefinitions: ref({
							title: makeColumn("", { primary: true }),
						}),
					},
				});

				const cell = wrapper.get('[data-test="data-table-cell"]');

				expect(cell.find('[data-test="data-table-field-label"]').exists()).toBe(false);
				expect(cell.get('[data-test="data-table-field-value"]').text()).toBe("Toy Story");
				expect(cell.get('[data-test="data-table-field-value"]').classes()).toContain(
					"@max-xl/data-table:w-full",
				);
			});

			test("keeps default card cells when no row-card slot is given", () => {
				const { wrapper } = mountTable();

				expect(wrapper.find('[data-test="data-table-row-card"]').exists()).toBe(false);
				expect(wrapper.get('[data-test="data-table-cell"]').classes()).toContain(
					"@max-xl/data-table:flex",
				);
				expect(wrapper.get('[data-test="data-table-cell"]').classes()).toContain(
					"@max-xl/data-table:static",
				);
			});

			test("shows custom row content only in cards and keeps wide column cells", () => {
				const rows = [sampleRow, { id: "456", title: "Aladdin" }];
				const receivedProps = [];

				const { wrapper } = mountTable({
					context: { paginatedRows: ref(rows.map((row) => makeRow(row))) },
					slots: {
						"row-card": (slotProps) => {
							receivedProps.push(slotProps);

							return `${slotProps.rowNumber}. ${slotProps.row.title}`;
						},
					},
				});

				expect(receivedProps.map(({ row, rowNumber }) => ({ row, rowNumber }))).toEqual([
					{ row: rows[0], rowNumber: 1 },
					{ row: rows[1], rowNumber: 2 },
				]);

				const cards = wrapper.findAll('[data-test="data-table-row-card"]');

				expect(cards).toHaveLength(2);
				expect(cards.map((card) => card.text())).toEqual(["1. Toy Story", "2. Aladdin"]);
				expect(cards[0].element.tagName).toBe("TD");
				expect(cards[0].classes()).toContain("hidden");
				expect(cards[0].classes()).toContain("@max-xl/data-table:block");

				const wideCells = wrapper.findAll('[data-test="data-table-cell"]');

				expect(wideCells).toHaveLength(2);
				expect(wideCells[0].classes()).toContain("@max-xl/data-table:hidden");
				expect(wideCells[0].element.tagName).toBe("TD");
			});

			test("spans visible data columns including injected actions in a row card", () => {
				const visibleColumnDefinitions = {
					title: makeColumn("Title", { last: false }),
					actions: makeColumn("Actions", { first: false, sortable: false }),
				};

				const { wrapper } = mountTable({
					context: { visibleColumnDefinitions: ref(visibleColumnDefinitions) },
					slots: { "row-card": "Custom card" },
				});

				expect(wrapper.get('[data-test="data-table-row-card"]').attributes("colspan")).toBe("2");
			});

			test("keeps selection with custom card content", () => {
				const { wrapper } = mountTable({
					context: { enableSelection: ref(true) },
					slots: { "row-card": "Custom card" },
				});

				const row = wrapper.get('[data-test="data-table-row"]');

				expect(row.find('[data-test="data-table-select-row"]').exists()).toBe(true);
				expect(row.get('[data-test="data-table-row-card"]').text()).toBe("Custom card");
			});
		});

		test("shows the caption sort hint only while sorting is enabled", async () => {
			const { context, wrapper } = mountTable({ slots: { caption: "Films" } });
			const caption = wrapper.get("caption");

			expect(caption.text()).toBe("Films");

			await wrapper.get('[data-test="data-table-sort"]').trigger("click");

			expect(context.sortColumn).toHaveBeenCalledWith("title");
			expect(caption.text()).toContain("Sorted by Title ascending");

			context.enableSort.value = false;

			await nextTick();

			expect(caption.text()).toBe("Films");
		});

		test("hides sort controls when sorting is disabled", () => {
			const { wrapper } = mountTable({
				context: { enableSort: ref(false) },
				slots: { caption: "Films", "sort-instruction": "Sort this column" },
			});

			expect(wrapper.find('[data-test="data-table-sort"]').exists()).toBe(false);

			expect(
				wrapper.get('[data-test="data-table-heading"]').attributes("aria-sort"),
			).toBeUndefined();

			expect(wrapper.text()).not.toContain("Sort this column");
			expect(wrapper.text()).not.toContain("Sorted by");
		});

		test("passes each sortable heading's icon to its button", () => {
			// The table has two sortable headings and one static heading.
			const { wrapper } = mountTable({
				context: {
					visibleColumnDefinitions: ref({
						title: makeColumn("Title"),
						team: makeColumn("Team"),
						actions: makeColumn("Actions", { sortable: false }),
					}),
				},
			});

			// The sort button in each sortable heading, in column order.
			const sortButtons = wrapper.findAll('[data-test="data-table-sort"]');
			// The heading for the static actions column.
			const staticHeading = wrapper.findAll('[data-test="data-table-heading"]')[2];

			expect(sortButtons).toHaveLength(2);
			expect(sortButtons[0].getComponent(UiButton).props("iconEnd")).toBe("icon-arrow-down");
			expect(sortButtons[1].getComponent(UiButton).props("iconEnd")).toBe("icon-arrow-up");
			expect(wrapper.findAll('[data-test="ui-button-icon-end"]')).toHaveLength(2);
			expect(staticHeading.find('[data-test="data-table-sort"]').exists()).toBe(false);
			expect(staticHeading.find('[data-test="ui-button-icon-end"]').exists()).toBe(false);
		});

		test("hides a controlled server sort while sorting is disabled", () => {
			const { wrapper } = mountTable({ context: { enableSort: ref(false) } });

			expect(
				wrapper.get('[data-test="data-table-heading"]').attributes("aria-sort"),
			).toBeUndefined();

			expect(wrapper.find('[data-test="data-table-sort"]').exists()).toBe(false);
		});

		test("passes cell content and the original row to a cell slot", () => {
			const rawRow = { address: { city: "Bristol" } };

			let receivedCell;
			let receivedRow;

			const { context, wrapper } = mountTable({
				context: {
					visibleColumnDefinitions: ref({ city: makeColumn("City") }),
					paginatedRows: ref([makeRow(rawRow, { city: "Bristol" })]),
				},
				slots: {
					city: ({ cell, row }) => {
						receivedCell = cell;
						receivedRow = row;

						return cell;
					},
				},
			});

			expect(receivedCell).toBe("Bristol");
			expect(receivedRow).toBe(context.paginatedRows.value[0].raw);
			expect(receivedRow).toEqual(rawRow);
			expect(wrapper.get('[data-test="data-table-field-value"]').text()).toBe("Bristol");
		});

		test("renders the actions slot in the injected column", () => {
			const { wrapper } = mountTable({
				context: {
					visibleColumnDefinitions: ref({
						title: makeColumn("Title", { last: false }),
						actions: makeColumn("Actions", {
							first: false,
							sortable: false,
							visuallyHiddenHeading: true,
						}),
					}),
					paginatedRows: ref([makeRow(sampleRow, { title: sampleRow.title, actions: "" })]),
				},
				slots: { actions: ({ row }) => row.id || "Actions" },
			});

			expect(
				wrapper.findAll('[data-test="data-table-heading"]').at(-1).get(".sr-only").text(),
			).toBe("Actions");

			const cells = wrapper.findAll('[data-test="data-table-cell"]');

			expect(
				cells
					.at(cells.length - 1)
					.get('[data-test="data-table-field-value"]')
					.text(),
			).toBe(sampleRow.id);
		});

		test("renders an actions heading slot visibly in the injected column", () => {
			const { wrapper } = mountTable({
				context: {
					visibleColumnDefinitions: ref({
						title: makeColumn("Title", { last: false }),
						actions: makeColumn("Actions", {
							first: false,
							sortable: false,
							visuallyHiddenHeading: true,
						}),
					}),
				},
				slots: { actions: ({ row }) => row.id, actions_heading: "Row actions" },
			});

			const actionHeading = wrapper.findAll('[data-test="data-table-heading"]').at(-1);

			expect(actionHeading.text()).toBe("Row actions");
			expect(actionHeading.find(".sr-only").exists()).toBe(false);
		});

		test.each([true, false])(
			"passes the column key and configured label to a heading slot when sortable is %s",
			(sortable) => {
				let headingProps;

				const { wrapper } = mountTable({
					context: {
						visibleColumnDefinitions: ref({ title: makeColumn("Film title", { sortable }) }),
					},
					slots: {
						title_heading: (slotProps) => {
							headingProps = slotProps;

							return `Custom ${slotProps.label}`;
						},
					},
				});

				expect(headingProps).toMatchObject({ key: "title", label: "Film title" });

				expect(wrapper.get('[data-test="data-table-heading"]').text()).toContain(
					"Custom Film title",
				);
			},
		);

		test("renders an explicit actions column with a visible heading", () => {
			const { wrapper } = mountTable({
				context: {
					visibleColumnDefinitions: ref({
						title: makeColumn("Title", { last: false }),
						actions: makeColumn("More", { first: false, sortable: false }),
					}),
				},
				slots: { actions: ({ row }) => row.id },
			});

			const actionHeading = wrapper.findAll('[data-test="data-table-heading"]').at(-1);

			expect(actionHeading.text()).toBe("More");
			expect(actionHeading.find(".sr-only").exists()).toBe(false);
		});

		test("renders only the columns it is given", () => {
			const { wrapper } = mountTable({
				slots: { actions: ({ row }) => row.id || "Actions" },
			});

			expect(wrapper.findAll('[data-test="data-table-heading"]')).toHaveLength(1);
			expect(wrapper.findAll('[data-test="data-table-cell"]')).toHaveLength(1);
		});

		test("passes a dotted column key value and the original row to a cell slot", () => {
			const rawRow = { address: { city: "Bristol" } };

			let receivedCell;
			let receivedRow;

			const { context, wrapper } = mountTable({
				context: {
					visibleColumnDefinitions: ref({ "address.city": makeColumn("City") }),
					paginatedRows: ref([makeRow(rawRow, { "address.city": "Bristol" })]),
				},
				slots: {
					"address.city": ({ cell, row }) => {
						receivedCell = cell;
						receivedRow = row;

						return cell;
					},
				},
			});

			expect(receivedCell).toBe("Bristol");
			expect(receivedRow).toBe(context.paginatedRows.value[0].raw);
			expect(receivedRow).toEqual(rawRow);
			expect(wrapper.get('[data-test="data-table-field-value"]').text()).toBe("Bristol");
		});

		test("should expose separate scroll indicator and scroll region hooks", () => {
			const { wrapper } = mountTable();
			const scrollIndicators = wrapper.get('[data-part="scroll-indicators"]');
			const scrollRegion = wrapper.get('[data-part="scroll-region"]');

			expect(scrollIndicators.classes()).not.toContain("overflow-x-auto");
			expect(scrollRegion.classes()).toContain("overflow-x-auto");
		});

		test("counts overflow only when the region can scroll", async () => {
			// Every callback given to the stand-in observer, so the test can
			// simulate a resize.
			const resizeCallbacks = [];

			vi.stubGlobal(
				"ResizeObserver",
				// A stand-in observer that lets the test run the overflow check
				// on demand.
				class {
					/**
					 * Save each observer callback for a simulated resize.
					 *
					 * @param  {Function}  callback
					 *     The callback to invoke when the region resizes.
					 */
					constructor(callback) {
						resizeCallbacks.push(callback);
					}

					/**
					 * Does nothing, because the test calls the saved callbacks
					 * itself.
					 */
					observe() {}

					/**
					 * Does nothing, because there is no real observer to stop.
					 */
					disconnect() {}
				},
			);

			// The fragment to inspect, and the host to unmount at the end.
			const { hostWrapper, wrapper } = mountTable({
				context: { overflowLabel: ref("Film cards") },
			});

			// The scroll region, whose widths the test fakes.
			const region = wrapper.get('[data-part="scroll-region"]');

			// A stand-in for the region's computed style, so the test can turn
			// scrolling on and off.
			const computedStyle = vi
				.spyOn(globalThis, "getComputedStyle")
				.mockReturnValue({ overflowX: "visible" });

			Object.defineProperties(region.element, {
				clientWidth: { configurable: true, value: 100 },
				scrollWidth: { configurable: true, value: 200 },
			});

			await nextTick();

			expect(resizeCallbacks.length).toBeGreaterThan(0);

			for (const callback of resizeCallbacks) {
				callback([{ target: region.element }]);
			}

			await nextTick();

			expect(wrapper.vm.isOverflowing).toBe(false);
			expect(computedStyle).toHaveBeenCalledWith(region.element);
			expect(region.attributes("tabindex")).toBe("-1");
			expect(region.attributes("role")).toBeUndefined();
			expect(wrapper.get('[data-part="scroll-indicators"]').classes()).not.toContain("show-right");

			computedStyle.mockReturnValue({ overflowX: "auto" });

			for (const callback of resizeCallbacks) {
				callback([{ target: region.element }]);
			}

			await nextTick();

			expect(wrapper.vm.isOverflowing).toBe(true);
			expect(region.attributes("tabindex")).toBe("0");
			expect(region.attributes("role")).toBe("region");

			hostWrapper.unmount();
		});

		test("should label an overflowing wrapper with overflowLabel", async () => {
			const { wrapper } = mountTable({ context: { overflowLabel: ref("Scrollable table") } });

			wrapper.vm.isOverflowing = true;

			await nextTick();

			const scrollWrapper = wrapper.find(".overflow-x-auto");

			expect(scrollWrapper.attributes("role")).toBe("region");
			expect(scrollWrapper.attributes("aria-label")).toBe("Scrollable table");
		});

		test("should omit the region role and label when overflowing without a label", async () => {
			const warning = vi.spyOn(console, "warn").mockImplementation(() => {});
			const { wrapper } = mountTable();

			wrapper.vm.isOverflowing = true;

			await nextTick();

			const scrollWrapper = wrapper.find(".overflow-x-auto");

			expect(scrollWrapper.attributes("role")).toBeUndefined();
			expect(scrollWrapper.attributes("aria-label")).toBeUndefined();
			expect(scrollWrapper.attributes("tabindex")).toBe("0");

			expect(warning).toHaveBeenCalledWith(
				"[data-table] An overflowing table needs a caption or `overflowLabel` to label its scroll region.",
			);
		});
	});

	describe("getSortInstruction", () => {
		test("prompts to sort an unsorted column", () => {
			const { wrapper } = mountTable();

			expect(wrapper.vm.getSortInstruction("title")).toBe("(sortable: activate to sort ascending)");
		});

		test("describes the ascending state and offers descending", async () => {
			const { context, wrapper } = mountTable();

			context.sortColumn("title");

			await nextTick();

			expect(wrapper.vm.getSortInstruction("title")).toBe(
				"(sorted ascending: activate to sort descending)",
			);
		});

		test("describes the descending state and offers ascending", async () => {
			const { context, wrapper } = mountTable();

			context.sortColumn("title");
			context.sortColumn("title");

			await nextTick();

			expect(wrapper.vm.getSortInstruction("title")).toBe(
				"(sorted descending: activate to sort ascending)",
			);
		});
	});
});
