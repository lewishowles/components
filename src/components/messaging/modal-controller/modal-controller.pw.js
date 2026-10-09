import { expect, test } from "@playwright/experimental-ct-vue";
import { createMount } from "@lewishowles/testing/playwright";

import StackingTestFixture from "./modal-controller.fixture.vue";

// Mount the stacking fixture to check modal management and focus restoration.
const mountStackingTest = createMount(StackingTestFixture);

test.describe("modal-controller", () => {
	test("renders a modal-controller", async ({ mount, page }) => {
		await mountStackingTest(mount);

		await expect(page.getByTestId("stacking-test-open-first")).toBeVisible();
	});

	test.describe("Modal stacking", () => {
		test("the first modal is inert when a second modal opens on top", async ({ mount, page }) => {
			await mountStackingTest(mount);

			await page.getByTestId("stacking-test-open-first").click();
			await expect(page.getByTestId("stacking-test-first-content")).toBeVisible();

			await page.getByTestId("stacking-test-open-second").click();
			await expect(page.getByTestId("stacking-test-second-content")).toBeVisible();

			// The first dialog whose background state is checked.
			const firstDialog = page
				.getByTestId("stacking-test-first-content")
				.locator("xpath=ancestor::dialog");

			// Whether the covered dialog is inert.
			const inert = await firstDialog.evaluate((el) => el.inert);

			expect(inert).toBe(true);
		});

		test("the first modal is no longer inert after the second modal closes", async ({
			mount,
			page,
		}) => {
			await mountStackingTest(mount);

			await page.getByTestId("stacking-test-open-first").click();
			await page.getByTestId("stacking-test-open-second").click();
			await page.getByTestId("stacking-test-close-second").click();

			// The first dialog whose background state is checked.
			const firstDialog = page
				.getByTestId("stacking-test-first-content")
				.locator("xpath=ancestor::dialog");

			// Whether the covered dialog is inert.
			const inert = await firstDialog.evaluate((el) => el.inert);

			expect(inert).toBe(false);
		});

		test("both modals remain in the DOM while stacked", async ({ mount, page }) => {
			await mountStackingTest(mount);

			await page.getByTestId("stacking-test-open-first").click();
			await page.getByTestId("stacking-test-open-second").click();

			await expect(page.getByTestId("stacking-test-first-content")).toBeAttached();
			await expect(page.getByTestId("stacking-test-second-content")).toBeAttached();
		});

		test("the built-in close button pops the stack, restoring the modal underneath", async ({
			mount,
			page,
		}) => {
			await mountStackingTest(mount);

			await page.getByTestId("stacking-test-open-first").click();
			await page.getByTestId("stacking-test-open-second").click();

			// The second dialog opened above the first.
			const secondDialog = page
				.getByTestId("stacking-test-second-content")
				.locator("xpath=ancestor::dialog");

			await secondDialog.locator('[data-test="modal-dialog-close"]').click();

			await expect(page.getByTestId("stacking-test-second-content")).not.toBeAttached();

			// The first dialog whose background state is checked.
			const firstDialog = page
				.getByTestId("stacking-test-first-content")
				.locator("xpath=ancestor::dialog");

			// Whether the covered dialog is inert.
			const inert = await firstDialog.evaluate((el) => el.inert);

			expect(inert).toBe(false);
		});

		test("Escape pops the stack, restoring the modal underneath", async ({ mount, page }) => {
			await mountStackingTest(mount);

			await page.getByTestId("stacking-test-open-first").click();
			await page.getByTestId("stacking-test-open-second").click();
			await page.keyboard.press("Escape");

			await expect(page.getByTestId("stacking-test-second-content")).not.toBeAttached();
			await expect(page.getByTestId("stacking-test-first-content")).toBeVisible();
		});
	});
});
