import { expect, test } from "@playwright/experimental-ct-vue";
import { createMount } from "@lewishowles/testing/playwright";

import BreadcrumbListFixture from "./breadcrumb-list.fixture.vue";

// Use a fixture that supplies breadcrumb items in the list slot.
const mountBreadcrumbList = createMount(BreadcrumbListFixture);

test.describe("breadcrumb-list", () => {
	test("renders a breadcrumb-list", async ({ mount, page }) => {
		await mountBreadcrumbList(mount);

		await expect(page.getByTestId("breadcrumb-list")).toBeVisible();
		await expect(page.getByTestId("breadcrumb-list-list")).toBeVisible();
		await expect(page.getByTestId("breadcrumb-item")).toHaveCount(2);
	});

	test("each item contains a chevron svg", async ({ mount, page }) => {
		await mountBreadcrumbList(mount);

		// Inspect each item's rendered separator.
		const items = page.getByTestId("breadcrumb-item");

		await expect(items.nth(0).locator("svg")).toBeAttached();
		await expect(items.nth(1).locator("svg")).toBeAttached();
		await expect(items.nth(0)).toHaveClass(/whitespace-nowrap/);
		await expect(items.nth(1)).toHaveClass(/whitespace-nowrap/);
	});

	test("does not visibly scroll a short chain", async ({ mount, page }) => {
		await page.setViewportSize({ height: 240, width: 320 });
		await mountBreadcrumbList(mount);

		// Measure the scrolling list after it renders.
		const list = page.getByTestId("breadcrumb-list-list");
		// Inspect the navigation region that contains the list.
		const nav = page.getByTestId("breadcrumb-list");

		// Compare the list's scroll position with its available width.
		const metrics = await list.evaluate((element) => ({
			clientWidth: element.clientWidth,
			scrollLeft: element.scrollLeft,
			scrollWidth: element.scrollWidth,
		}));

		await expect(list).toHaveClass(/overflow-x-auto/);
		await expect(nav).not.toHaveClass(/show-left/);
		await expect(nav).not.toHaveClass(/show-right/);
		expect(metrics.scrollWidth).toBe(metrics.clientWidth);
		expect(metrics.scrollLeft).toBe(0);
	});
});
