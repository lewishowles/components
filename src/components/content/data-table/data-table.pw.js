import { expect, test } from "@playwright/experimental-ct-vue";
import { createMount } from "@lewishowles/testing/playwright";

import DataTable from "./data-table.vue";
import CardWidthStateFixture from "./fixtures/card-width-state.fixture.vue";
import DataTableRowLinkFixture from "./fixtures/data-table-row-link.fixture.vue";
import SearchCallbackFixture from "./fixtures/search-callback.fixture.vue";
import SearchableContentFixture from "./fixtures/searchable-content.fixture.vue";
import ServerFixture from "./fixtures/server.fixture.vue";
import ShowingItemsFixture from "./fixtures/showing-items.fixture.vue";
import SortableContentFixture from "./fixtures/sortable-content.fixture.vue";
import ToolbarFixture from "./fixtures/toolbar.fixture.vue";
import ToolbarPostSearchFixture from "./fixtures/toolbar-post-search.fixture.vue";

// The columns used by the table examples.
const columns = {
	title: { label: "Title", primary: true },
	release_year: { label: "Release year" },
	box_office: { label: "Box office ($m)" },
};

// This device name overflows the table at 40rem, so tests exercise scrolling
// rather than the card layout.
const longDeviceName =
	"LaptopWithAnUnbrokenNameThatExtendsPastTheWidthOfTheTableAndKeepsGoingForAnotherLongSection";

// The films shown in the table examples.
const data = [
	{
		id: "2e644b4b-51e8-4519-ab31-d9a37e2d0434",
		title: "Toy Story",
		release_year: "1995",
		box_office: "373.6",
	},
	{
		id: "da9eff2a-c10e-42a3-ab3f-9f252c574384",
		title: "Aladdin",
		release_year: "1992",
		box_office: "1,054.0",
	},
	{
		id: "3ffd9ae1-ef4f-4f6e-b408-a2c5b58a3305",
		title: "The Lion King",
		release_year: "1994",
		box_office: "968.5",
	},
	{
		id: "5c247b4a-a64d-46aa-94aa-7794fe9b7b59",
		title: "The Emperor's New Groove",
		release_year: "2000",
		box_office: "169.3",
	},
	{
		id: "6b2d8c0d-76b2-40dd-adf9-5800a0526c0f",
		title: "Up",
		release_year: "2009",
		box_office: "735.1",
	},
];

// Additional films for paging and overflow tests.
const extendedData = [
	...data,
	{
		id: "2594b1c7-865f-4e1c-8056-1da172e6e291",
		title: "Finding Nemo",
		release_year: "2003",
		box_office: "940.3",
	},
	{
		id: "c92adb1c-2911-4af2-8262-63edb6e69b0c",
		title: "Monsters, Inc.",
		release_year: "2001",
		box_office: "577.4",
	},
	{
		id: "93e011fd-6d0b-490f-82b9-47a51aa0b039",
		title: "Ratatouille",
		release_year: "2007",
		box_office: "620.7",
	},
	{
		id: "cad1137a-0174-444c-b2da-d97f0f884d63",
		title: "WALL-E",
		release_year: "2008",
		box_office: "521.3",
	},
	{
		id: "018c2baa-efb5-4f8b-a5e2-0f10a6eff30f",
		title: "Brave",
		release_year: "2012",
		box_office: "540.4",
	},
	{
		id: "63b48efa-b91e-4b5d-a92c-a629383993c4",
		title: "Inside Out",
		release_year: "2015",
		box_office: "857.6",
	},
	{
		id: "5a25addd-3e0a-4974-a3e6-4edb8d7e632e",
		title: "Coco",
		release_year: "2017",
		box_office: "807.1",
	},
	{
		id: "e7853c36-6dac-40f6-9aff-b500c7daa17d",
		title: "Frozen",
		release_year: "2013",
		box_office: "1,290.0",
	},
	{
		id: "51ae5c91-3e71-4aff-8c75-9bf3bedea21b",
		title: "Moana",
		release_year: "2016",
		box_office: "643.3",
	},
	{
		id: "b374343a-97cd-413e-af8e-b6601a165671",
		title: "Zootopia",
		release_year: "2016",
		box_office: "1,023.8",
	},
];

// Mount data-table with sensible defaults for testing.
const mountDataTable = createMount(DataTable, { props: { data, columns } });
// Mount without merged defaults to check the configured column order.
const mountDataTableRaw = createMount(DataTable);
// A linked card whose destination function runs inside the browser.
const mountRowLinkFixture = createMount(DataTableRowLinkFixture);
// A toolbar mount with its default controls.
const mountDataTableToolbar = createMount(ToolbarFixture);
// A toolbar mount with search controls after its content.
const mountDataTableToolbarWithPostSearch = createMount(ToolbarPostSearchFixture);

test.describe("data-table", () => {
	test("a component is rendered", async ({ mount, page }) => {
		await mountDataTable(mount);

		await expect(page.getByTestId("data-table")).toBeVisible();
	});

	test.describe("cards", () => {
		test("opens a row when the card is tapped", async ({ mount, page }) => {
			await page.route("**/films/123", (route) => route.fulfill({ body: "Film opened" }));
			await mountRowLinkFixture(mount);
			await setTableWidth(page, "30rem");

			// Tap the card content rather than the link's hidden text.
			const card = page.getByTestId("data-table-row-card");
			// The card's position on screen, so the tap lands on its text.
			const bounds = await card.boundingBox();

			await page.mouse.click(bounds.x + 10, bounds.y + 10);
			await expect(page).toHaveURL(/\/films\/123$/);
		});

		test("opens a row when a default card is tapped", async ({ mount, page }) => {
			await page.route("**/films/123", (route) => route.fulfill({ body: "Film opened" }));
			await mountRowLinkFixture(mount, { props: { showRowCard: false } });
			await setTableWidth(page, "30rem");
			await expect(page.getByTestId("data-table-row").getByRole("rowheader")).toHaveAccessibleName(
				"Toy Story",
			);

			// The release year value, away from the link's hidden text.
			const value = page.getByTestId("data-table-field-value").filter({ hasText: "1995" });
			// The value's position on screen, so the tap lands on its text.
			const bounds = await value.boundingBox();

			await page.mouse.click(bounds.x + 10, bounds.y + 10);
			await expect(page).toHaveURL(/\/films\/123$/);
		});

		test("tabs to one row link and opens it with Enter", async ({ mount, page }) => {
			await page.route("**/films/123", (route) => route.fulfill({ body: "Film opened" }));
			await mountRowLinkFixture(mount);
			await setTableWidth(page, "30rem");

			// The single card link in the tab order.
			const link = page.getByTestId("data-table-row-link");

			await expect(link).toHaveCount(1);
			await expect(link).toHaveAccessibleName("Toy Story");
			await rowCheckbox(page, 0).focus();
			await page.keyboard.press("Tab");
			await expect(page.getByTestId("row-link-nested-button")).toBeFocused();
			await page.keyboard.press("Tab");
			await expect(link).toBeFocused();
			await expect(page.getByTestId("data-table-row")).not.toHaveCSS("box-shadow", "none");
			await test.info().attach("data-table-focused-row-link", {
				body: await page.getByTestId("data-table-row").screenshot(),
				contentType: "image/png",
			});
			await page.keyboard.press("Enter");
			await expect(page).toHaveURL(/\/films\/123$/);
		});

		test("keeps the checkbox and card button independent of the row link", async ({
			mount,
			page,
		}) => {
			await mountRowLinkFixture(mount);
			await setTableWidth(page, "30rem");

			await rowCheckbox(page, 0).click();
			await expect(rowCheckbox(page, 0)).toBeChecked();
			await page.getByTestId("row-link-nested-button").click();
			await expect(page.getByTestId("row-link-button-clicks")).toHaveText("1");
			await expect(page).not.toHaveURL(/\/films\/123$/);
		});

		test("hides the custom card row link at wide widths", async ({ mount, page }) => {
			await mountRowLinkFixture(mount);
			await setTableWidth(page, "40rem");

			// The card link, still in the DOM but hidden at wide widths.
			const link = page.getByTestId("data-table-row-link");

			await expect(link).toBeHidden();
			await rowCheckbox(page, 0).focus();
			await page.keyboard.press("Tab");
			await expect(link).not.toBeFocused();
		});

		test("hides the default card row link at wide widths", async ({ mount, page }) => {
			await mountRowLinkFixture(mount, { props: { showRowCard: false } });
			await setTableWidth(page, "40rem");

			// The default card link remains in the DOM at wide widths.
			const link = page.getByTestId("data-table-row-link");

			await expect(link).toBeHidden();
			await rowCheckbox(page, 0).focus();
			await page.keyboard.press("Tab");
			await expect(link).not.toBeFocused();
		});

		test("shows cards at narrow component widths while keeping table headers", async ({
			mount,
			page,
		}) => {
			await mountDataTableRaw(mount, {
				props: {
					data: [data[0]],
					columns,
					enableSelection: true,
				},
				slots: { title_heading: "Film title" },
			});

			await setTableWidth(page, "30rem");

			// The table whose narrow layout is checked.
			const table = page.getByTestId("data-table-table");
			// The row whose narrow layout is checked.
			const row = page.getByTestId("data-table-row");
			// The first heading in the narrow table.
			const titleHeading = heading(page, 0);

			await expect(table).toHaveCSS("display", "block");
			await expect(row).toHaveCSS("display", "grid");
			await expect(rowCell(page, 0, 1)).toHaveCSS("display", "flex");
			await expect(rowCell(page, 0, 0).getByTestId("data-table-field-label")).toHaveText("Title");
			await expect(rowCell(page, 0, 1).getByTestId("data-table-field-label")).toHaveText(
				"Release year",
			);
			await expect(rowCell(page, 0, 0).getByTestId("data-table-field-label")).toHaveAttribute(
				"aria-hidden",
				"true",
			);
			await expect(rowCell(page, 0, 0).getByTestId("data-table-field-label")).toBeVisible();
			await expect(titleHeading).toHaveAttribute("role", "columnheader");
			await expect(titleHeading.getByTestId("data-table-card-heading")).toHaveText("Title");
			await expect(titleHeading.getByTestId("data-table-sort")).toBeHidden();
			await expect(selectAll(page)).toBeHidden();
			await expect(page.getByTestId("data-table-card-controls")).toBeVisible();
			await expect(
				page.getByTestId("data-table-toolbar").getByTestId("data-table-card-controls"),
			).toBeVisible();
			await expect(page.getByRole("combobox", { name: "Sort by" })).toBeVisible();
			await expect(page.getByTestId("data-table-card-select-all-rows")).toBeVisible();

			await setTableWidth(page, "40rem");

			await expect(table).toHaveCSS("display", "table");
			await expect(rowCell(page, 0, 0).getByTestId("data-table-field-label")).toBeHidden();
			await expect(titleHeading.getByTestId("data-table-sort")).toBeVisible();
			await expect(selectAll(page)).toBeVisible();
			await expect(page.getByTestId("data-table-card-controls")).toBeHidden();
			await expect(page.getByTestId("data-table-layout")).toHaveClass(/@container\/data-table/);
		});

		// The optional checkbox changes the width available to each card field.
		for (const enableSelection of [false, true]) {
			test(`keeps card labels beside values with selection ${enableSelection ? "on" : "off"}`, async ({
				mount,
				page,
			}) => {
				await mountDataTableRaw(mount, {
					props: {
						columns,
						data: [
							{
								...data[0],
								title: "AnUnbrokenFilmTitleThatKeepsGoingUntilItMustWrapInsideTheCard",
							},
						],
						enableSelection,
					},
				});

				await setTableWidth(page, "30rem");

				// The release year field, short enough for its label and value
				// to share a line.
				const shortCell = rowCell(page, 0, 1);
				// The visible column label at the left of the field.
				const label = shortCell.getByTestId("data-table-field-label");
				// The release year at the right edge of the field.
				const value = shortCell.getByTestId("data-table-field-value");
				// The long primary value must wrap within its cell.
				const longValue = rowCell(page, 0, 0).getByTestId("data-table-field-value");
				// The bounds of the whole field, to check the value reaches its
				// right edge.
				const cellBounds = await shortCell.boundingBox();
				// The bounds of the visible label.
				const labelBounds = await label.boundingBox();
				// The bounds of the field value.
				const valueBounds = await value.boundingBox();

				expect(labelBounds.x + labelBounds.width).toBeLessThanOrEqual(valueBounds.x);
				expect(Math.abs(labelBounds.y - valueBounds.y)).toBeLessThanOrEqual(4);
				expect(
					Math.abs(valueBounds.x + valueBounds.width - cellBounds.x - cellBounds.width),
				).toBeLessThanOrEqual(1);

				// The guide line drawn after the label.
				const guideLine = await label.evaluate((element) => {
					// The line's width and its spacing from the label and
					// value.
					const { marginInlineEnd, marginInlineStart, width } = getComputedStyle(
						element,
						"::after",
					);

					return { marginInlineEnd, marginInlineStart, width: Number.parseFloat(width) };
				});

				expect(guideLine.width).toBeGreaterThan(0);
				expect(guideLine.marginInlineStart).toBe("8px");
				expect(guideLine.marginInlineEnd).toBe("8px");

				// The guide line beside the wrapped value, which keeps a
				// minimum
				// width so the pair stays visibly joined.
				const wrappedGuideLineWidth = await rowCell(page, 0, 0)
					.getByTestId("data-table-field-label")
					.evaluate((element) => Number.parseFloat(getComputedStyle(element, "::after").width));

				expect(wrappedGuideLineWidth).toBeGreaterThanOrEqual(24);
				expect(
					await longValue.evaluate(
						(element) =>
							element.scrollWidth <= element.clientWidth &&
							element.clientHeight > Number.parseFloat(getComputedStyle(element).lineHeight),
					),
				).toBe(true);

				await test.info().attach(`data-table-card-fields-selection-${enableSelection}`, {
					body: await page.getByTestId("data-table-row").screenshot(),
					contentType: "image/png",
				});
			});
		}

		test("shows custom card content with the table card styling and selection", async ({
			mount,
			page,
		}) => {
			await mountDataTableRaw(mount, {
				props: { data: [data[0]], columns, enableSelection: true },
				slots: { "row-card": '<div data-test="custom-card-content">Film details</div>' },
			});

			await setTableWidth(page, "30rem");

			// The row supplies the card's border and padding.
			const row = page.getByTestId("data-table-row");
			// The user's content lives in one table cell.
			const card = page.getByTestId("data-table-row-card");
			// The region that scrolls a wide table, which must not clip a
			// card's focus ring.
			const scrollRegion = page.getByTestId("data-table-scroll-region");
			// The cell holding the row checkbox, in its own column beside the
			// card content.
			const selectionCell = row.getByRole("cell").first();

			// The row checkbox's option, which keeps its control centred in the
			// selection column at every width.
			const checkboxOption = page
				.getByTestId("data-table-select-row")
				.locator('[data-part="option"]');

			await expect(row).toHaveCSS("display", "grid");
			await expect(row).toHaveCSS("border-top-style", "solid");
			await expect(row).toHaveCSS("border-bottom-width", "1px");
			await expect(row).toHaveCSS("padding-top", "12px");
			await expect(scrollRegion).toHaveCSS("overflow-x", "visible");
			await expect(scrollRegion).toHaveAttribute("tabindex", "-1");
			await expect(scrollRegion).not.toHaveAttribute("role");

			await expect(page.getByTestId("data-table-scroll-indicators")).not.toHaveClass(
				/show-(left|right)/,
			);

			await expect(checkboxOption).toHaveCSS("justify-content", "center");
			await expect(card).toBeVisible();

			// Where the checkbox cell sits on screen.
			const selectionBounds = await selectionCell.boundingBox();
			// Where the custom card content sits on screen.
			const cardBounds = await card.boundingBox();

			expect(selectionBounds.x + selectionBounds.width).toBeLessThanOrEqual(cardBounds.x);
			expect(selectionBounds.y).toBe(cardBounds.y);
			await expect(card.getByTestId("custom-card-content")).toHaveText("Film details");
			await expect(page.getByTestId("data-table-cell").first()).toBeHidden();
			await expect(page.getByTestId("data-table-select-row")).toBeVisible();

			await setTableWidth(page, "40rem");

			await expect(card).toBeHidden();
			await expect(row).toHaveCSS("border-bottom-width", "0px");
			await expect(checkboxOption).toHaveCSS("justify-content", "center");
			await expect(page.getByTestId("data-table-cell").first()).toBeVisible();
		});

		test("selection sits left of the values in a default narrow card", async ({ mount, page }) => {
			await mountDataTableRaw(mount, {
				props: { data: [data[0]], columns, enableSelection: true },
			});

			await setTableWidth(page, "30rem");

			// The only row, shown as a default narrow card.
			const row = page.getByTestId("data-table-row");
			// The cell holding the row checkbox, in its own column beside the
			// card content.
			const selectionCell = row.getByRole("cell").first();
			// The card's column values, stacked down the second column.
			const dataCells = row.getByTestId("data-table-cell");

			await expect(row).toHaveCSS("display", "grid");

			// Where the checkbox cell sits on screen.
			const selectionBounds = await selectionCell.boundingBox();
			// Where the first column value sits on screen.
			const firstCellBounds = await dataCells.first().boundingBox();

			expect(selectionBounds.x + selectionBounds.width).toBeLessThanOrEqual(firstCellBounds.x);
			expect(selectionBounds.y).toBe(firstCellBounds.y);
		});

		test("card controls sort and select the same rows as the table header", async ({
			mount,
			page,
		}) => {
			await mountDataTableRaw(mount, {
				props: { columns, data, enableSelection: true },
				slots: {
					"sort-by-label": "Order films by",
					"sort-ascending-label": "Ascending order",
					"sort-descending-label": "Descending order",
					"sort-direction-label": "Direction:",
				},
			});
			await setTableWidth(page, "30rem");

			// The card sorting control.
			const cardSort = page.getByRole("combobox", { name: "Order films by" });
			// The card sort direction control.
			const direction = page.getByTestId("data-table-card-sort-direction");
			// The card select-all checkbox.
			const cardSelectAll = page.getByTestId("data-table-card-select-all-rows").locator("input");

			await expect(direction).toHaveCount(0);
			await expect(cardSort.locator("option")).toHaveText([
				"Order films by",
				"Title",
				"Release year",
				"Box office ($m)",
			]);
			await cardSort.selectOption("title");

			await expect(direction).toHaveCount(1);
			await expect(direction).toHaveAccessibleName("Direction: Ascending order");
			await expect(cardSort.locator("option")).toHaveText([
				"Title",
				"Release year",
				"Box office ($m)",
			]);
			await expect(page.getByTestId("data-table-row").first()).toContainText("Aladdin");

			await direction.focus();
			await direction.press("Space");

			await expect(direction).toHaveAccessibleName("Direction: Descending order");
			await expect(page.getByTestId("data-table-row").first()).toContainText("Up");

			await cardSelectAll.focus();
			await cardSelectAll.press("Space");

			await expect(cardSelectAll).toBeChecked();
			await expect(rowCheckbox(page, 0)).toBeChecked();

			await setTableWidth(page, "40rem");

			await expect(cardSort).toBeHidden();
			await expect(selectAll(page)).toBeChecked();
			await sortByColumn(page, "Title");
			await expect(page.getByTestId("data-table-row").first()).toContainText("Aladdin");
			await selectAll(page).uncheck();
			await setTableWidth(page, "30rem");

			await expect(direction).toHaveAccessibleName("Direction: Ascending order");
			await expect(cardSelectAll).not.toBeChecked();
		});

		test("keeps a narrow comparison table scrollable when cards are disabled", async ({
			mount,
			page,
		}) => {
			await mountDataTableRaw(mount, {
				props: {
					columns: {
						device: { label: "Device name" },
						last_seen: { label: "Last seen" },
					},
					data: [{ device: longDeviceName, last_seen: "4 minutes ago" }],
					narrowLayout: "scroll",
					overflowLabel: "Device comparison table",
				},
			});

			await setTableWidth(page, "30rem");

			// The table inside the horizontal scroll region.
			const table = page.getByTestId("data-table-table");
			// The named region that contains the table.
			const scrollRegion = page.getByRole("region", { name: "Device comparison table" });

			await expect(table).toHaveCSS("display", "table");
			await expect(page.getByTestId("data-table-row")).toHaveCSS("display", "table-row");
			await expect(page.getByTestId("data-table-heading").first()).toBeVisible();
			await expect(page.getByTestId("data-table-sort").first()).toBeVisible();
			await expect(page.getByTestId("data-table-field-label").first()).toBeHidden();
			await expect(page.getByTestId("data-table-card-controls")).toBeHidden();
			await expect(page.getByTestId("data-table-layout")).not.toHaveClass(/@container\/data-table/);

			// The measured widths of the region and table.
			const widths = await scrollRegion.evaluate((element) => ({
				client: element.clientWidth,
				scroll: element.scrollWidth,
			}));

			expect(widths.scroll).toBeGreaterThan(widths.client);
		});

		test("keeps selection, sort, search and page state without extra emits across width changes", async ({
			mount,
			page,
		}) => {
			await mount(CardWidthStateFixture);

			await rowCheckbox(page, 0).click();
			await sortByColumn(page, "Title");
			await searchInput(page).fill("film");
			await selectPage(page, 2);

			// The displayed card width state.
			const state = page.getByTestId("data-table-card-width-state");
			// The displayed card selection state.
			const selection = page.getByTestId("data-table-card-width-selection");
			// The count of card width state updates.
			const stateUpdates = page.getByTestId("data-table-card-width-state-updates");
			// The count of card selection updates.
			const selectionUpdates = page.getByTestId("data-table-card-width-selection-updates");

			await expect(state).toContainText('"page":2');
			await expect(state).toContainText('"search":"film"');
			await expect(state).toContainText('"column":"title"');
			await expect(selection).toContainText('"uuid":"server-a"');

			// The card width state before resizing.
			const stateBeforeResize = await state.textContent();
			// The card selection before resizing.
			const selectionBeforeResize = await selection.textContent();
			// The width update count before resizing.
			const stateUpdatesBeforeResize = await stateUpdates.textContent();
			// The selection update count before resizing.
			const selectionUpdatesBeforeResize = await selectionUpdates.textContent();

			await setTableWidth(page, "30rem");

			await expect(rowCell(page, 0, 0).getByTestId("data-table-field-label")).toBeVisible();
			await expect(state).toHaveText(stateBeforeResize);
			await expect(selection).toHaveText(selectionBeforeResize);
			await expect(stateUpdates).toHaveText(stateUpdatesBeforeResize);
			await expect(selectionUpdates).toHaveText(selectionUpdatesBeforeResize);

			await setTableWidth(page, "40rem");

			await expect(rowCell(page, 0, 0).getByTestId("data-table-field-label")).toBeHidden();
			await expect(state).toHaveText(stateBeforeResize);
			await expect(selection).toHaveText(selectionBeforeResize);
			await expect(stateUpdates).toHaveText(stateUpdatesBeforeResize);
			await expect(selectionUpdates).toHaveText(selectionUpdatesBeforeResize);
		});

		test("keeps the selection column header in cards while hiding select-all", async ({
			mount,
			page,
		}) => {
			await mountDataTableRaw(mount, {
				props: { data: [data[0]], columns, enableSelection: true },
				slots: { "select-all-rows-label": "Choose all films" },
			});

			await setTableWidth(page, "30rem");

			// The column headers in the table.
			const headerCells = page.locator('thead [role="columnheader"]');

			// The visible body cells in the table.
			const bodyCells = page
				.getByTestId("data-table-row")
				.locator('[role="cell"], [role="rowheader"]');

			await expect(selectAll(page)).toBeHidden();
			await expect(headerCells).toHaveCount(4);
			await expect(bodyCells).toHaveCount(4);
			await expect(headerCells.first()).toContainText("Choose all films");
			await expect(headerCells.nth(1).getByTestId("data-table-card-heading")).toHaveText("Title");
			await expect(rowCell(page, 0, 0)).toContainText("Toy Story");
		});
	});

	test.describe("rendering", () => {
		test("keeps table controls visible while server data is pending", async ({ mount, page }) => {
			await mountDataTableRaw(mount, {
				props: {
					columns,
					data,
					error: null,
					loading: true,
					mode: "server",
					totalRows: 15,
				},
				slots: { "loading-label": "Loading movies" },
			});

			await expect(page.getByTestId("data-table-loading")).toContainText("Loading movies");
			await expect(page.getByTestId("data-table-toolbar")).toBeVisible();
			await expect(page.getByTestId("data-table-table")).toBeVisible();
			await expect(page.getByTestId("data-table-sort")).toHaveCount(Object.keys(columns).length);
			await expect(page.getByTestId("data-table-pagination")).toBeVisible();
			await expect(page.getByTestId("data-table-row")).toHaveCount(0);

			await setTableWidth(page, "30rem");

			// The row that shows loading progress.
			const loadingRow = page.getByTestId("data-table-loading-row");

			await expect(loadingRow).toHaveCSS("display", "block");
			await expect(loadingRow).toHaveCSS("border-top-width", "1px");
			await expect(loadingRow.getByRole("cell")).toHaveCSS("display", "block");
		});

		test("keeps table controls visible when server loading fails", async ({ mount, page }) => {
			await mountDataTableRaw(mount, {
				props: {
					columns,
					data,
					error: "Request failed",
					loading: false,
					mode: "server",
					totalRows: 15,
				},
				slots: { error: "Could not load movies." },
			});

			await expect(page.getByTestId("data-table-error")).toContainText("Could not load movies.");
			await expect(page.getByTestId("data-table-toolbar")).toBeVisible();
			await expect(page.getByTestId("data-table-table")).toBeVisible();
			await expect(page.getByTestId("data-table-sort")).toHaveCount(Object.keys(columns).length);
			await expect(page.getByTestId("data-table-pagination")).toBeVisible();
			await expect(page.getByTestId("data-table-row")).toHaveCount(0);

			await setTableWidth(page, "30rem");

			// The row that shows the table error.
			const errorRow = page.getByTestId("data-table-error-row");

			await expect(errorRow).toHaveCSS("display", "block");
			await expect(errorRow).toHaveCSS("border-top-width", "1px");
			await expect(errorRow.getByRole("cell")).toHaveCSS("display", "block");
		});

		test("reports search and sort changes without transforming supplied rows", async ({
			mount,
			page,
		}) => {
			await mount(ServerFixture);

			await expect(page.getByTestId("app-pagination-showing-items-label")).toHaveText(
				"Showing 1–2 of 20 items",
			);

			await sortByColumn(page, "Title");
			await expect(heading(page, 0)).toHaveAttribute("aria-sort", "ascending");
			await expect(page.getByTestId("data-table-server-state")).toContainText('"field":"title"');
			await expect(rowCell(page, 0, 0).getByTestId("data-table-field-value")).toHaveText("Zulu");

			await sortByColumn(page, "Title");
			await expect(heading(page, 0)).toHaveAttribute("aria-sort", "descending");
			await expect(page.getByTestId("data-table-server-state")).toContainText('"field":"title"');

			await searchInput(page).fill("Alpha");
			await expect(page.getByTestId("data-table-row")).toHaveCount(2);
			await expect(page.getByTestId("data-table-server-state")).toContainText('"search":"Alpha"');
		});

		test("keeps server sort controls on the displayed column when sortSource names another field", async ({
			mount,
			page,
		}) => {
			await mountDataTableRaw(mount, {
				props: {
					columns: { title: { label: "Title", sortSource: "title_sort" } },
					data,
					error: null,
					loading: false,
					mode: "server",
					state: {
						page: 1,
						sort: { column: "title", direction: "ascending", field: "title_sort" },
					},
					totalRows: data.length,
				},
			});

			await expect(heading(page, 0)).toHaveAttribute("aria-sort", "ascending");
			await sortByColumn(page, "Title");
			await expect(heading(page, 0)).toHaveAttribute("aria-sort", "descending");

			await setTableWidth(page, "30rem");

			// The card sort menu, showing the displayed column.
			const cardSort = page.getByTestId("data-table-card-sort-column").locator("select");
			// The card button that switches the sort direction.
			const direction = page.getByTestId("data-table-card-sort-direction");

			await expect(cardSort).toHaveValue("title");
			await expect(direction).toHaveAccessibleName(/Descending/);
			await direction.click();
			await expect(direction).toHaveAccessibleName(/Ascending/);
		});

		test("keeps server search controls available when no rows match", async ({ mount, page }) => {
			await mountDataTableRaw(mount, {
				props: {
					data: [],
					mode: "server",
					state: {
						page: 1,
						itemsPerPage: 10,
						sort: null,
						filters: {
							search: "Missing",
						},
					},
					totalRows: 0,
				},
			});

			await expect(searchInput(page)).toHaveValue("Missing");
			await expect(page.getByTestId("data-table-no-results")).toBeVisible();
		});

		test("shows which table edges have content hidden beyond them", async ({ mount, page }) => {
			await mountDataTableRaw(mount, {
				props: {
					data: [{ device: longDeviceName, last_seen: "4 minutes ago" }],
					columns: {
						device: { label: "Device name" },
						last_seen: { label: "Last seen" },
					},
					enableSearch: false,
					overflowLabel: "Scrollable device table",
				},
			});

			// The indicators for horizontal overflow.
			const scrollIndicators = page.getByTestId("data-table-scroll-indicators");
			// The region that scrolls horizontally.
			const scrollRegion = page.getByTestId("data-table-scroll-region");

			await expect(scrollIndicators).not.toHaveClass(/show-left/);
			await expect(scrollIndicators).not.toHaveClass(/show-right/);

			await setTableWidth(page, "40rem");

			await expect(scrollIndicators).not.toHaveClass(/show-left/);
			await expect(scrollIndicators).toHaveClass(/show-right/);

			await scrollRegion.evaluate((element) => {
				element.scrollLeft = (element.scrollWidth - element.clientWidth) / 2;
				element.dispatchEvent(new Event("scroll"));
			});

			await expect(scrollIndicators).toHaveClass(/show-left/);
			await expect(scrollIndicators).toHaveClass(/show-right/);

			await scrollRegion.evaluate((element) => {
				element.scrollLeft = element.scrollWidth;
				element.dispatchEvent(new Event("scroll"));
			});

			await expect(scrollIndicators).toHaveClass(/show-left/);
			await expect(scrollIndicators).not.toHaveClass(/show-right/);
		});

		test("a caption labels the overflow region and keeps horizontal scrolling inside it", async ({
			mount,
			page,
		}) => {
			await mountDataTableRaw(mount, {
				props: {
					data: [{ device: longDeviceName, last_seen: "4 minutes ago" }],
					columns: {
						device: { label: "Device name" },
						last_seen: { label: "Last seen" },
					},
					enableSearch: false,
				},
				slots: { caption: "Device table" },
			});

			await setTableWidth(page, "40rem");

			// The named region that contains the device table.
			const scrollRegion = page.getByRole("region", { name: "Device table" });

			await expect(scrollRegion).toBeVisible();

			expect(await getTextLineCount(heading(page, 0).getByTestId("ui-button-label"))).toBe(1);
			expect(
				await getTextLineCount(rowCell(page, 0, 1).getByTestId("data-table-field-value")),
			).toBe(1);

			// The measured size and scroll position of the table region.
			const metrics = await scrollRegion.evaluate((element) => ({
				clientWidth: element.clientWidth,
				documentWidth: document.documentElement.scrollWidth,
				scrollWidth: element.scrollWidth,
				tableWidth: element.querySelector("table").getBoundingClientRect().width,
				viewportWidth: window.innerWidth,
			}));

			expect(metrics.scrollWidth).toBeGreaterThan(metrics.clientWidth);
			expect(metrics.tableWidth).toBeGreaterThan(metrics.clientWidth);
			expect(metrics.documentWidth).toBeLessThanOrEqual(metrics.viewportWidth);
		});

		test("overflowLabel labels the overflow region when no caption is provided", async ({
			mount,
			page,
		}) => {
			// The accessible name for the overflow region.
			const overflowLabel = "Scrollable device table";

			await mountDataTableRaw(mount, {
				props: {
					data: [{ device: longDeviceName, last_seen: "4 minutes ago" }],
					columns: {
						device: { label: "Device name" },
						last_seen: { label: "Last seen" },
					},
					enableSearch: false,
					overflowLabel,
				},
			});

			await setTableWidth(page, "40rem");

			// The region that carries the overflow label.
			const scrollRegion = page.getByRole("region", { name: overflowLabel });

			await expect(scrollRegion).toBeVisible();
			await expect(scrollRegion).toHaveAttribute("aria-label", overflowLabel);
			await expect(scrollRegion).not.toHaveAttribute("aria-labelledby");
		});

		test("an overflowing table keeps its scroll wrapper keyboard-usable without an accessible label", async ({
			mount,
			page,
		}) => {
			await mountDataTableRaw(mount, {
				props: {
					data: [{ device: longDeviceName, last_seen: "4 minutes ago" }],
					columns: {
						device: { label: "Device name" },
						last_seen: { label: "Last seen" },
					},
					enableSearch: false,
				},
			});

			await setTableWidth(page, "40rem");

			// The wrapper that scrolls the wide table.
			const scrollWrapper = page.getByTestId("data-table").locator(".overflow-x-auto");

			await expect(scrollWrapper).toHaveAttribute("tabindex", "0");
			await expect(scrollWrapper).not.toHaveAttribute("role");
			await expect(scrollWrapper).not.toHaveAttribute("aria-label");
			await expect(scrollWrapper).not.toHaveAttribute("aria-labelledby");
		});

		test("a description column can override the minimum width and wrap", async ({
			mount,
			page,
		}) => {
			await mountDataTableRaw(mount, {
				props: {
					data: [
						{
							device: "Laptop",
							description: "A long description that should wrap normally in this column.",
						},
					],
					columns: {
						device: { label: "Device name" },
						description: { label: "Description", columnClasses: "min-w-0" },
					},
					enableSearch: false,
				},
			});

			await setTableWidth(page, "12rem");

			// The sortable description heading.
			const descriptionHeading = heading(page, 1).getByTestId("data-table-sort");
			// A description cell whose order is checked.
			const descriptionCell = rowCell(page, 0, 1);

			await expect(descriptionHeading).toHaveClass(/min-w-0/);

			await expect(descriptionHeading).not.toHaveClass(/min-w-32/);
			await expect(descriptionCell).toHaveClass(/min-w-0/);
			await expect(descriptionCell).not.toHaveClass(/min-w-32/);
			expect(
				await getTextLineCount(descriptionCell.getByTestId("data-table-field-value")),
			).toBeGreaterThan(1);
		});

		test("a message is displayed if no data is available", async ({ mount, page }) => {
			await mountDataTable(mount, { props: { data: [] } });

			await expect(page.getByTestId("data-table-no-data")).toBeVisible();
			await expect(page.getByTestId("data-table-no-results")).not.toBeAttached();
		});

		test("the appropriate table is rendered when provided with data", async ({ mount, page }) => {
			await mountDataTable(mount);

			await expect(page.getByTestId("data-table-table")).toBeVisible();
			await expect(page.getByTestId("data-table-heading")).toHaveCount(3);
			await expect(page.getByTestId("data-table-row")).toHaveCount(5);
			await expect(page.getByTestId("data-table-cell")).toHaveCount(15);
		});

		test("appends an actions column that stays narrow and spaced from its neighbour", async ({
			mount,
			page,
		}) => {
			await mountDataTableRaw(mount, {
				props: { columns, data, enableSearch: false },
				slots: { actions: '<button type="button">View</button>' },
			});

			// The index of the appended actions column.
			const actionsColumnIndex = Object.keys(columns).length;
			// The actions column heading.
			const actionHeading = heading(page, actionsColumnIndex);
			// The heading next to the actions column.
			const adjacentHeading = heading(page, actionsColumnIndex - 1);
			// A cell in the actions column.
			const actionCell = rowCell(page, 0, actionsColumnIndex);
			// The cell next to the actions cell.
			const adjacentCell = rowCell(page, 0, actionsColumnIndex - 1);

			// The measured width of the actions heading.
			const actionHeadingWidth = await actionHeading.evaluate(
				(element) => element.getBoundingClientRect().width,
			);

			// The measured width of the adjacent heading.
			const adjacentHeadingWidth = await adjacentHeading.evaluate(
				(element) => element.getBoundingClientRect().width,
			);

			await expect(actionHeading.locator(".sr-only")).toBeAttached();
			expect(actionHeadingWidth).toBeLessThan(adjacentHeadingWidth);
			await expect(actionHeading).toHaveClass(/ps-3/);
			await expect(actionHeading).not.toHaveClass(/pe-3/);
			await expect(actionCell).toHaveClass(/ps-3/);
			await expect(actionCell).not.toHaveClass(/pe-3/);
			await expect(adjacentHeading.getByTestId("data-table-sort")).toHaveClass(/pe-3/);
			await expect(adjacentCell).toHaveClass(/pe-3/);
		});

		test("renders an actions heading slot visibly in the injected column", async ({
			mount,
			page,
		}) => {
			await mountDataTableRaw(mount, {
				props: { columns, data, enableSearch: false },
				slots: {
					actions: '<button type="button">View</button>',
					actions_heading: "Row actions",
				},
			});

			// The heading for the appended actions column.
			const actionHeading = heading(page, Object.keys(columns).length);

			await expect(actionHeading).toContainText("Row actions");
			await expect(actionHeading.locator(".sr-only")).toHaveCount(0);
		});

		test("renders a column source without a cell slot", async ({ mount, page }) => {
			await mountDataTableRaw(mount, {
				props: {
					columns: { city: { label: "City", source: "address.city" } },
					data: [{ address: { city: "Bristol" } }],
					enableSearch: false,
				},
			});

			await expect(rowCell(page, 0, 0).getByTestId("data-table-field-value")).toHaveText("Bristol");
		});

		test("a primary column can be defined", async ({ mount, page }) => {
			await mountDataTable(mount);

			await expect(cell(page, 0)).toHaveClass(/font-semibold/);
		});

		test("column headings have scope='col'", async ({ mount, page }) => {
			await mountDataTable(mount);

			// The headings displayed in the table.
			const headings = page.getByTestId("data-table-heading");
			// The number of displayed headings.
			const count = await headings.count();

			for (let i = 0; i < count; i++) {
				await expect(headings.nth(i)).toHaveAttribute("scope", "col");
			}
		});

		test("primary column cells render as th elements with scope='row'", async ({ mount, page }) => {
			await mountDataTable(mount);

			expect(await cell(page, 0).evaluate((el) => el.tagName)).toBe("TH");
			await expect(cell(page, 0)).toHaveAttribute("scope", "row");
			expect(await cell(page, 1).evaluate((el) => el.tagName)).toBe("TD");
		});

		test("a label can be provided to the search input", async ({ mount, page }) => {
			// The custom label for the search input.
			const label = "Find a character";

			await mountDataTable(mount, { slots: { "search-label": label } });

			await expect(
				page.getByTestId("data-table-search-input").getByTestId("form-label"),
			).toHaveText(label);
		});

		test("a placeholder can be provided to the search input", async ({ mount, page }) => {
			// The custom placeholder for the search input.
			const placeholder = "Enter a character name or movie to begin";

			await mountDataTable(mount, { props: { searchPlaceholder: placeholder } });

			await expect(searchInput(page)).toHaveAttribute("placeholder", placeholder);
		});
	});

	test.describe("column configuration", () => {
		test("columns can be given labels", async ({ mount, page }) => {
			await mountDataTable(mount, {
				props: {
					columns: {
						title: { label: "Title" },
						release_year: { label: "Release year" },
						box_office: { label: "Box office ($m)" },
					},
				},
			});

			await expect(heading(page, 0)).toContainText("Title");
			await expect(heading(page, 1)).toContainText("Release year");
			await expect(heading(page, 2)).toContainText("Box office ($m)");
		});

		test("columns can be hidden via configuration", async ({ mount, page }) => {
			await mountDataTable(mount, {
				props: { columns: { ...columns, release_year: { hidden: true } } },
			});

			await expect(page.getByTestId("data-table-heading")).toHaveCount(2);
			await expect(page.getByTestId("data-table-row")).toHaveCount(5);
			await expect(page.getByTestId("data-table-cell")).toHaveCount(10);
		});

		test("classes can be applied to a column's heading", async ({ mount, page }) => {
			await mountDataTable(mount, {
				props: {
					columns: {
						...columns,
						box_office: { label: "Box office", sortable: false, headingClasses: "text-right" },
					},
				},
			});

			await expect(heading(page, 2)).toHaveClass(/text-right/);
			await expect(cell(page, 2)).not.toHaveClass(/text-right/);
		});

		test("classes can be applied to a column's cells", async ({ mount, page }) => {
			await mountDataTable(mount, {
				props: {
					columns: { ...columns, box_office: { label: "Box office", cellClasses: "text-right" } },
				},
			});

			await expect(heading(page, 2)).not.toHaveClass(/text-right/);
			await expect(cell(page, 2)).toHaveClass(/text-right/);
		});

		test("classes can be applied to both headings and cells in a column", async ({
			mount,
			page,
		}) => {
			await mountDataTable(mount, {
				props: {
					columns: {
						...columns,
						box_office: { label: "Box office", sortable: false, columnClasses: "text-right" },
					},
				},
			});

			await expect(heading(page, 2)).toHaveClass(/text-right/);
			await expect(cell(page, 2)).toHaveClass(/text-right/);
		});

		test("classes can be defined for a column in multiple ways and combined", async ({
			mount,
			page,
		}) => {
			await mountDataTable(mount, {
				props: {
					columns: {
						...columns,
						box_office: {
							label: "Box office",
							sortable: false,
							columnClasses: "text-right",
							headingClasses: "text-purple-800",
							cellClasses: "text-purple-600",
						},
					},
				},
			});

			await expect(heading(page, 2)).toHaveClass(/text-right/);
			await expect(heading(page, 2)).toHaveClass(/text-purple-800/);
			await expect(heading(page, 2)).not.toHaveClass(/text-purple-600/);

			await expect(cell(page, 2)).toHaveClass(/text-right/);
			await expect(cell(page, 2)).toHaveClass(/text-purple-600/);
			await expect(cell(page, 2)).not.toHaveClass(/text-purple-800/);
		});

		test("columns use tabular numbers by default and allow an opt-out", async ({ mount, page }) => {
			await mountDataTable(mount, {
				props: {
					columns: { ...columns, box_office: { label: "Box office ($m)", tabularNums: false } },
				},
			});

			await expect(cell(page, 0)).toHaveClass(/tabular-nums/);
			await expect(cell(page, 2)).not.toHaveClass(/tabular-nums/);
		});

		test("column order is determined by configuration", async ({ mount, page }) => {
			await mountDataTableRaw(mount, {
				props: {
					data,
					columns: {
						box_office: { label: "Box office ($m)" },
						title: { label: "Title" },
						release_year: { label: "Release year" },
					},
				},
			});

			await expect(heading(page, 0)).toContainText("Box office ($m)");
			await expect(heading(page, 1)).toContainText("Title");
			await expect(heading(page, 2)).toContainText("Release year");
		});
	});

	test.describe("search", () => {
		test("no rows are filtered by default", async ({ mount, page }) => {
			await mountDataTable(mount);

			await expect(page.getByTestId("data-table-row")).toHaveCount(5);
		});

		test("a search should show matching rows", async ({ mount, page }) => {
			await mountDataTable(mount);

			await searchInput(page).fill("Aladdin");

			await expect(page.getByTestId("data-table-row")).toHaveCount(1);
		});

		test("a search with no results should show the no results message", async ({ mount, page }) => {
			await mountDataTable(mount);

			await searchInput(page).fill("Not found");
			await setTableWidth(page, "30rem");

			await expect(page.getByTestId("data-table-no-results")).toBeVisible();
		});

		test("a column can be excluded from the search", async ({ mount, page }) => {
			await mountDataTable(mount, {
				props: { columns: { ...columns, release_year: { searchable: false } } },
			});

			await searchInput(page).fill("1994");

			await expect(page.getByTestId("data-table-no-results")).toBeVisible();
		});

		test("a column can define custom searchable content", async ({ mount, page }) => {
			await mount(SearchableContentFixture);

			await searchInput(page).fill("buzz");

			await expect(page.getByTestId("data-table-row")).toHaveCount(1);
			await expect(cell(page, 0).getByTestId("data-table-field-value")).toHaveText("Toy Story");
		});

		test("a column can define a custom search callback", async ({ mount, page }) => {
			await mount(SearchCallbackFixture);

			await searchInput(page).fill("AB23456");

			await expect(page.getByTestId("data-table-row")).toHaveCount(1);
			await expect(cell(page, 0).getByTestId("data-table-field-value")).toHaveText("AB23 456");
		});

		test("a search can be reset", async ({ mount, page }) => {
			await mountDataTable(mount);

			await expect(page.getByTestId("data-table-row")).toHaveCount(5);
			await expect(page.getByTestId("data-table-search-reset-button")).not.toBeVisible();

			await searchInput(page).fill("Aladdin");

			await expect(page.getByTestId("data-table-row")).toHaveCount(1);
			await expect(page.getByTestId("data-table-search-reset-button")).toBeVisible();

			await page.getByTestId("data-table-search-reset-button").click();

			await expect(page.getByTestId("data-table-row")).toHaveCount(5);
			await expect(page.getByTestId("data-table-search-reset-button")).not.toBeVisible();
			await expect(searchInput(page)).toBeFocused();
		});

		test("the status region announces the result count when a search matches rows", async ({
			mount,
			page,
		}) => {
			await mountDataTable(mount);

			await searchInput(page).fill("Aladdin");

			await expect(page.getByTestId("data-table-status")).toHaveText(
				'Showing 1 result for "Aladdin"',
			);
		});

		test("the status region announces when no results are found", async ({ mount, page }) => {
			await mountDataTable(mount);

			await searchInput(page).fill("Not found");

			await expect(page.getByTestId("data-table-status")).toHaveText('No results for "Not found"');
		});
	});

	test.describe("sort", () => {
		test("keeps icons visible on sortable headings as their sort state changes", async ({
			mount,
			page,
		}) => {
			await mountDataTable(mount, {
				props: {
					columns: {
						...columns,
						release_year: { label: "Release year", sortable: false },
					},
				},
			});

			// The sort button in the Title heading.
			const titleSort = heading(page, 0).getByTestId("data-table-sort");
			// The sort button in the Box office heading.
			const boxOfficeSort = heading(page, 2).getByTestId("data-table-sort");

			await expect(titleSort.getByTestId("ui-button-icon-end")).toBeVisible();
			await expect(boxOfficeSort.getByTestId("ui-button-icon-end")).toBeVisible();
			await expect(heading(page, 1).getByTestId("data-table-sort")).toHaveCount(0);
			await expect(heading(page, 1).getByTestId("ui-button-icon-end")).toHaveCount(0);
			await expect(heading(page, 0)).not.toHaveAttribute("aria-sort");
			await expect(heading(page, 2)).not.toHaveAttribute("aria-sort");

			await titleSort.click();

			await expect(heading(page, 0)).toHaveAttribute("aria-sort", "ascending");
			await expect(titleSort.getByTestId("ui-button-icon-end")).toBeVisible();
			await expect(boxOfficeSort.getByTestId("ui-button-icon-end")).toBeVisible();

			await titleSort.click();

			await expect(heading(page, 0)).toHaveAttribute("aria-sort", "descending");
			await expect(titleSort.getByTestId("ui-button-icon-end")).toBeVisible();

			await boxOfficeSort.click();

			await expect(heading(page, 0)).not.toHaveAttribute("aria-sort");
			await expect(heading(page, 2)).toHaveAttribute("aria-sort", "ascending");
			await expect(titleSort.getByTestId("ui-button-icon-end")).toBeVisible();
			await expect(boxOfficeSort.getByTestId("ui-button-icon-end")).toBeVisible();
		});

		test("keeps the sort icon inside its heading button in a narrow scrolling table", async ({
			mount,
			page,
		}) => {
			await page.setViewportSize({ width: 390, height: 800 });
			await mountDataTable(mount, { props: { narrowLayout: "scroll" } });

			// The sort button in the Title heading.
			const titleSort = heading(page, 0).getByTestId("data-table-sort");
			// The text inside the sortable heading.
			const label = titleSort.getByTestId("ui-button-label");
			// The icon inside the sortable heading.
			const icon = titleSort.getByTestId("ui-button-icon-end");

			await expect(label).toBeVisible();
			await expect(icon).toBeVisible();

			// The bounds of the sort button that contains the text and icon.
			const buttonBounds = await titleSort.boundingBox();
			// The bounds of the arrow beside the heading text.
			const iconBounds = await icon.boundingBox();

			expect(buttonBounds).not.toBeNull();
			expect(iconBounds).not.toBeNull();
			expect(iconBounds.x).toBeGreaterThan(buttonBounds.x);
			expect(iconBounds.x + iconBounds.width).toBeLessThanOrEqual(
				buttonBounds.x + buttonBounds.width,
			);
		});

		test("keeps rows in order when a heading is clicked with sorting disabled", async ({
			mount,
			page,
		}) => {
			await mountDataTable(mount, {
				props: {
					enableSort: false,
					state: { sort: { column: "title", direction: "ascending" } },
				},
			});

			// The first table heading after sorting.
			const titleHeading = heading(page, 0);

			await expect(page.getByTestId("data-table-sort")).toHaveCount(0);
			await expect(titleHeading).not.toHaveAttribute("aria-sort");
			await expect(rowCell(page, 0, 0).getByTestId("data-table-field-value")).toHaveText(
				"Toy Story",
			);

			await titleHeading.click();

			await expect(rowCell(page, 0, 0).getByTestId("data-table-field-value")).toHaveText(
				"Toy Story",
			);
			await expect(titleHeading).not.toHaveAttribute("aria-sort");
		});

		test("a table can be sorted", async ({ mount, page }) => {
			await mountDataTable(mount);

			await expect(rowCell(page, 0, 0).getByTestId("data-table-field-value")).toHaveText(
				"Toy Story",
			);
			await expect(rowCell(page, 1, 0).getByTestId("data-table-field-value")).toHaveText("Aladdin");

			await sortByColumn(page, "Title");

			await expect(rowCell(page, 0, 0).getByTestId("data-table-field-value")).toHaveText("Aladdin");
			await expect(rowCell(page, 1, 0).getByTestId("data-table-field-value")).toHaveText(
				"The Emperor's New Groove",
			);
		});

		test("the appropriate aria-sort is added to the sorted column", async ({ mount, page }) => {
			await mountDataTable(mount);

			await expect(heading(page, 0)).not.toHaveAttribute("aria-sort");

			await sortByColumn(page, "Title");

			await expect(heading(page, 0)).toHaveAttribute("aria-sort", "ascending");

			await sortByColumn(page, "Title");

			await expect(heading(page, 0)).toHaveAttribute("aria-sort", "descending");
		});

		test("the status region announces the sort state", async ({ mount, page }) => {
			await mountDataTable(mount);

			await sortByColumn(page, "Title");

			await expect(page.getByTestId("data-table-status")).toHaveText("Sorted by Title ascending");

			await sortByColumn(page, "Title");

			await expect(page.getByTestId("data-table-status")).toHaveText("Sorted by Title descending");
		});

		test("a column can define custom sortable content", async ({ mount, page }) => {
			await mount(SortableContentFixture);

			await sortByColumn(page, "Title");

			await expect(rowCell(page, 0, 0).getByTestId("data-table-field-value")).toHaveText(
				"Toy Story",
			);
		});
	});

	test.describe("pagination", () => {
		test("tables are paginated by default", async ({ mount, page }) => {
			await mountDataTable(mount, { props: { data: extendedData } });

			await expect(page.getByTestId("data-table-pagination")).toBeVisible();
			await expect(page.getByTestId("data-table-row")).toHaveCount(10);

			await assertCurrentPage(page, 1);
		});

		test("pagination can be disabled", async ({ mount, page }) => {
			await mountDataTable(mount, { props: { data: extendedData, enablePagination: false } });

			await expect(page.getByTestId("data-table-pagination")).not.toBeAttached();
			await expect(page.getByTestId("data-table-row")).toHaveCount(15);
		});

		test("the user can choose which page of items to view", async ({ mount, page }) => {
			await mountDataTable(mount, { props: { data: extendedData } });

			await expect(page.getByTestId("data-table-row")).toHaveCount(10);
			await expect(cell(page, 0).getByTestId("data-table-field-value")).toHaveText("Toy Story");

			await selectPage(page, 2);

			await expect(page.getByTestId("data-table-row")).toHaveCount(5);
			await expect(cell(page, 0).getByTestId("data-table-field-value")).toHaveText("Inside Out");
		});

		test("the current page is reset when the sorted column is changed", async ({ mount, page }) => {
			await mountDataTable(mount, { props: { data: extendedData } });

			await selectPage(page, 2);
			await sortByColumn(page, "Title");

			await assertCurrentPage(page, 1);
		});

		test("the current page is reset when the sort direction is changed", async ({
			mount,
			page,
		}) => {
			await mountDataTable(mount, { props: { data: extendedData } });

			await selectPage(page, 2);
			await sortByColumn(page, "Title");
			await assertCurrentPage(page, 1);

			await selectPage(page, 2);
			await sortByColumn(page, "Title");
			await assertCurrentPage(page, 1);
		});

		test("the showing items indicator can be overridden", async ({ mount, page }) => {
			await mount(ShowingItemsFixture);

			await expect(page.getByTestId("app-pagination-showing-items-label")).toHaveText(
				"1 to 10 of 15",
			);
		});
	});

	test.describe("user configuration", () => {
		test("user configuration cannot be selected if no name is present", async ({ mount, page }) => {
			await mountDataTable(mount);

			await expect(page.getByTestId("data-table-display-options")).not.toBeAttached();
			await expect(cell(page, 0)).toHaveClass(/py-4/);
		});

		test.describe("table density", () => {
			test("table density can be selected", async ({ mount, page }) => {
				await mountDataTable(mount, { props: { name: "table-name" } });

				await expect(cell(page, 0)).toHaveClass(/py-4/);

				await openUserConfiguration(page);

				await page.getByTestId("data-table-density-compact").click();

				await expect(cell(page, 0)).toHaveClass(/py-2/);
			});
		});

		test.describe("column visibility", () => {
			test.afterEach(async ({ page }) => {
				await page.localStorage.removeItem("data-table:sample-table:columns");
			});

			test("all columns are visible by default", async ({ mount, page }) => {
				await mountDataTable(mount, { props: { name: "table-name" } });

				await expect(page.getByTestId("data-table-heading")).toHaveCount(3);
				await expect(page.getByTestId("data-table-display-options")).toBeVisible();

				await openUserConfiguration(page);

				await expect(page.getByTestId("data-table-columns-checkbox")).toHaveCount(3);
				await expect(columnCheckbox(page, 0)).toBeChecked();
				await expect(columnCheckbox(page, 1)).toBeChecked();
				await expect(columnCheckbox(page, 2)).toBeChecked();

				await columnCheckbox(page, 0).click();

				await expect(columnCheckbox(page, 0)).not.toBeChecked();
				await expect(page.getByTestId("data-table-heading")).toHaveCount(2);
			});

			test("custom visibility is retrieved from localStorage", async ({ mount, page }) => {
				await page.localStorage.setItem(
					"data-table:sample-table:columns",
					'{"title":true,"release_year":false,"box_office":false}',
				);

				await mountDataTable(mount, { props: { name: "sample-table" } });

				await expect(page.getByTestId("data-table-heading")).toHaveCount(1);

				await openUserConfiguration(page);

				await expect(columnCheckbox(page, 0)).toBeChecked();
				await expect(columnCheckbox(page, 1)).not.toBeChecked();
				await expect(columnCheckbox(page, 2)).not.toBeChecked();

				await columnCheckbox(page, 1).click();

				await expect(columnCheckbox(page, 1)).toBeChecked();
				await expect(page.getByTestId("data-table-heading")).toHaveCount(2);
			});
		});
	});

	test.describe("selection", () => {
		test("preserves selected rows across pages while keeping select-all page-scoped", async ({
			mount,
			page,
		}) => {
			await mount(ServerFixture);

			await rowCheckbox(page, 0).click();
			await expect(page.getByTestId("data-table-footer-selection")).toContainText(
				"1 rows selected",
			);

			await selectPage(page, 2);
			await selectAll(page).click();
			await expect(rowCheckbox(page, 0)).toBeChecked();
			await expect(rowCheckbox(page, 1)).toBeChecked();
			await expect(page.getByTestId("data-table-status")).toHaveText("3 of 20 rows selected");

			await selectPage(page, 1);
			await expect(rowCheckbox(page, 0)).toBeChecked();
			await expect(rowCheckbox(page, 1)).not.toBeChecked();
			await expect(page.getByTestId("data-table-footer-selection")).toContainText(
				"3 rows selected",
			);
		});

		test("columns cannot be selected by default", async ({ mount, page }) => {
			await mountDataTable(mount);

			await expect(page.getByTestId("data-table-select-all-rows")).not.toBeAttached();
			await expect(page.getByTestId("data-table-select-row")).not.toBeAttached();
		});

		test("selection can be enabled", async ({ mount, page }) => {
			await mountDataTable(mount, { props: { enableSelection: true } });

			await expect(page.getByTestId("data-table-select-all-rows")).toBeVisible();
			await expect(page.getByTestId("data-table-select-row")).toHaveCount(5);

			// The number of row selection controls.
			const count = await page.getByTestId("data-table-select-row").count();

			for (let i = 0; i < count; i++) {
				await expect(rowCheckbox(page, i)).not.toBeChecked();
			}
		});

		test("a user can select all rows with one press", async ({ mount, page }) => {
			await mountDataTable(mount, { props: { enableSelection: true } });

			await selectAll(page).click();

			// The number of row selection controls.
			const count = await page.getByTestId("data-table-select-row").count();

			for (let i = 0; i < count; i++) {
				await expect(rowCheckbox(page, i)).toBeChecked();
			}
		});

		test("a user can deselect all rows with one press", async ({ mount, page }) => {
			await mountDataTable(mount, { props: { enableSelection: true } });

			await selectAll(page).click();
			await selectAll(page).click();

			// The number of row selection controls.
			const count = await page.getByTestId("data-table-select-row").count();

			for (let i = 0; i < count; i++) {
				await expect(rowCheckbox(page, i)).not.toBeChecked();
			}
		});

		test("unchecking a single checkbox is reflected in the select all rows checkbox", async ({
			mount,
			page,
		}) => {
			await mountDataTable(mount, { props: { enableSelection: true } });

			await selectAll(page).click();

			await expect(selectAll(page)).toBeChecked();

			await rowCheckbox(page, 0).click();

			await expect(selectAll(page)).not.toBeChecked();
		});

		test("checking all checkboxes manually is reflected in the select all rows checkbox", async ({
			mount,
			page,
		}) => {
			await mountDataTable(mount, { props: { enableSelection: true } });

			await expect(selectAll(page)).not.toBeChecked();

			// The number of row selection controls.
			const count = await page.getByTestId("data-table-select-row").count();

			for (let i = 0; i < count; i++) {
				await rowCheckbox(page, i).click();
			}

			await expect(selectAll(page)).toBeChecked();
		});

		test("the select-all checkbox shows indeterminate state when some rows are selected", async ({
			mount,
			page,
		}) => {
			await mountDataTable(mount, { props: { enableSelection: true } });

			await rowCheckbox(page, 0).click();

			// Whether the select-all control is partly selected.
			const isIndeterminate = await selectAll(page).evaluate((el) => el.indeterminate);

			expect(isIndeterminate).toBe(true);
		});

		test("the select-all checkbox is not indeterminate when no rows are selected", async ({
			mount,
			page,
		}) => {
			await mountDataTable(mount, { props: { enableSelection: true } });

			// Whether the select-all control is partly selected.
			const isIndeterminate = await selectAll(page).evaluate((el) => el.indeterminate);

			expect(isIndeterminate).toBe(false);
		});

		test("the select-all checkbox is not indeterminate when all rows are selected", async ({
			mount,
			page,
		}) => {
			await mountDataTable(mount, { props: { enableSelection: true } });

			await selectAll(page).click();

			// Whether the select-all control is partly selected.
			const isIndeterminate = await selectAll(page).evaluate((el) => el.indeterminate);

			expect(isIndeterminate).toBe(false);
		});

		test("each row checkbox has a distinct accessible label", async ({ mount, page }) => {
			await mountDataTable(mount, { props: { enableSelection: true } });

			for (let i = 0; i < 5; i++) {
				await expect(
					page.getByTestId("data-table-select-row").nth(i).getByTestId("form-label"),
				).toHaveText(`Select row ${i + 1}`);
			}
		});

		test("the status region announces partial row selection", async ({ mount, page }) => {
			await mountDataTable(mount, { props: { enableSelection: true } });

			await rowCheckbox(page, 0).click();

			await expect(page.getByTestId("data-table-status")).toHaveText("1 of 5 rows selected");
		});

		test("the status region announces when all rows are selected", async ({ mount, page }) => {
			await mountDataTable(mount, { props: { enableSelection: true } });

			await selectAll(page).click();

			await expect(page.getByTestId("data-table-status")).toHaveText("All 5 rows selected");
		});

		test("the status region announces when all rows are deselected", async ({ mount, page }) => {
			await mountDataTable(mount, { props: { enableSelection: true } });

			await selectAll(page).click();
			await selectAll(page).click();

			await expect(page.getByTestId("data-table-status")).toHaveText("All rows deselected");
		});
	});
});

test.describe("data-table fragments", () => {
	test.describe("data-table-toolbar", () => {
		test("allows the configure label to be customised", async ({ mount, page }) => {
			await mountDataTableToolbar(mount, { slots: { "configure-label": "Options" } });

			await expect(page.getByTestId("data-table-display-options").locator("summary")).toHaveText(
				"Options",
			);
		});

		test("sizes and bottom-aligns a container-query post-search control", async ({
			mount,
			page,
		}) => {
			await page.setViewportSize({ width: 1200, height: 800 });
			await mountDataTableToolbarWithPostSearch(mount);

			// The search control used for alignment.
			const searchControl = page.getByTestId("data-table-search");
			// The button group used for alignment.
			const buttonGroup = page.getByTestId("form-button-group");
			// The bounds of the search control.
			const searchBounds = await searchControl.boundingBox();
			// The bounds of the button group.
			const buttonGroupBounds = await buttonGroup.boundingBox();

			expect(searchBounds).not.toBeNull();
			expect(buttonGroupBounds).not.toBeNull();
			expect(buttonGroupBounds.width).toBeGreaterThan(0);

			// The bottom edge of the search control.
			const searchBottom = searchBounds.y + searchBounds.height;
			// The bottom edge of the button group.
			const buttonGroupBottom = buttonGroupBounds.y + buttonGroupBounds.height;
			// The difference between the controls' bottom edges.
			const bottomEdgeDifference = Math.abs(searchBottom - buttonGroupBottom);

			expect(bottomEdgeDifference).toBeLessThanOrEqual(2);
		});
	});
});

/**
 * Locate the nth column heading.
 *
 * @param  {object}  page
 * @param  {number}  n
 *
 * @returns  {object}
 *     The requested heading locator.
 */
function heading(page, n) {
	return page.getByTestId("data-table-heading").nth(n);
}

/**
 * Locate the nth cell across all rows.
 *
 * @param  {object}  page
 * @param  {number}  n
 *
 * @returns  {object}
 *     The requested cell locator.
 */
function cell(page, n) {
	return page.getByTestId("data-table-cell").nth(n);
}

/**
 * Locate a cell by row and column index.
 *
 * @param  {object}  page
 * @param  {number}  row
 * @param  {number}  col
 *
 * @returns  {object}
 *     The cell locator at the requested row and column.
 */
function rowCell(page, row, col) {
	return page.getByTestId("data-table-row").nth(row).getByTestId("data-table-cell").nth(col);
}

/**
 * Locate the search input.
 *
 * @param  {object}  page
 *
 * @returns  {object}
 *     The search input locator.
 */
function searchInput(page) {
	return page.getByTestId("data-table-search-input").locator("input");
}

/**
 * Locate the select-all checkbox input.
 *
 * @param  {object}  page
 *
 * @returns  {object}
 *     The select-all input locator.
 */
function selectAll(page) {
	return page.getByTestId("data-table-select-all-rows").locator("input");
}

/**
 * Locate the checkbox input for the nth data row.
 *
 * @param  {object}  page
 * @param  {number}  n
 *
 * @returns  {object}
 *     The requested row checkbox locator.
 */
function rowCheckbox(page, n) {
	return page.getByTestId("data-table-select-row").nth(n).locator("input");
}

/**
 * Locate the checkbox input for the nth column visibility toggle.
 *
 * @param  {object}  page
 * @param  {number}  n
 *
 * @returns  {object}
 *     The requested column checkbox locator.
 */
function columnCheckbox(page, n) {
	return page.getByTestId("data-table-columns-checkbox").nth(n).locator("input");
}

/**
 * Constrain the component to exercise its own horizontal overflow wrapper.
 *
 * @param  {object}  page
 * @param  {string}  width
 */
async function setTableWidth(page, width) {
	await page.getByTestId("data-table").evaluate((element, width) => {
		element.style.width = width;
	}, width);
}

/**
 * Count the layout lines occupied by the visible text in a locator.
 *
 * @param  {object}  locator
 *
 * @returns  {Promise<number>}
 *     The number of rendered text lines.
 */
async function getTextLineCount(locator) {
	return locator.evaluate((element) => {
		// The first text node in the locator.
		const textNode = [...element.childNodes].find(
			(node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim(),
		);

		if (!textNode) {
			return 0;
		}

		// The range used to measure rendered text lines.
		const range = document.createRange();

		range.selectNodeContents(textNode);

		return range.getClientRects().length;
	});
}

/**
 * Sort the table by the column with the given title.
 *
 * @param  {object}  page
 *     The Playwright page object.
 * @param  {string}  columnTitle
 *     The title of the column to sort by.
 */
async function sortByColumn(page, columnTitle) {
	await page.getByTestId("data-table-sort").filter({ hasText: columnTitle }).click();
}

/**
 * Select the given page of results, then verify it becomes the current page.
 *
 * @param  {object}  page
 *     The Playwright page object.
 * @param  {number}  pageNum
 *     The page to select.
 */
async function selectPage(page, pageNum) {
	await page
		.getByTestId("app-pagination-page-button")
		.nth(pageNum - 1)
		.click();

	await assertCurrentPage(page, pageNum);
}

/**
 * Verify that the given page number is the currently active page.
 *
 * @param  {object}  page
 *     The Playwright page object.
 * @param  {number}  pageNum
 *     The page number to assert.
 */
async function assertCurrentPage(page, pageNum) {
	await expect(
		page.locator('[data-test="app-pagination-page"] [aria-current="page"]'),
	).toContainText(String(pageNum));
}

/**
 * Open the user configuration panel within the data table.
 *
 * @param  {object}  page
 *     The Playwright page object.
 */
async function openUserConfiguration(page) {
	await expect(page.getByTestId("data-table-display-options")).toBeVisible();
	await page.getByTestId("data-table-display-options").locator("summary").click();
	await expect(
		page.getByTestId("data-table-display-options").locator("[data-part=content]"),
	).toBeVisible();
}
