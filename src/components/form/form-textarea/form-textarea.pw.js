import { expect, test } from "@playwright/experimental-ct-vue";
import { testSupplementaryInfo } from "#test/ct/support/form-supplementary.js";
import { createMount } from "@lewishowles/testing/playwright";

import FormTextarea from "./form-textarea.vue";

// Mount form-textarea with sensible defaults for testing.
const mountFormTextarea = createMount(FormTextarea, {
	props: { id: "id-abc" },
	slots: { default: "Your name" },
});

test.describe("form-textarea", () => {
	test("a textarea is rendered", async ({ mount, page }) => {
		await mountFormTextarea(mount);

		// The rendered field contains its textarea and label.
		const formTextarea = page.getByTestId("form-textarea");

		await expect(formTextarea).toBeVisible();

		// The textarea carries the ID used by its label.
		const textareaElement = formTextarea.locator("textarea");
		// The label points to the same textarea ID.
		const labelElement = formTextarea.getByTestId("form-label");

		await expect(textareaElement).toHaveAttribute("id", "id-abc");
		// The optional indicator is hidden without a form-wrapper ancestor.
		// See form-label.test.js for the form-wrapper case.
		await expect(labelElement).toHaveText("Your name");
		await expect(labelElement).toHaveAttribute("for", "id-abc");
	});

	test("additional attributes can be provided to the textarea", async ({ mount, page }) => {
		await mountFormTextarea(mount, { inputAttributes: { autocomplete: "given-name" } });

		await expect(page.getByTestId("form-textarea").locator("textarea")).toHaveAttribute(
			"autocomplete",
			"given-name",
		);
	});

	test.describe("aria-invalid", () => {
		test("is set when an error is provided", async ({ mount, page }) => {
			await mountFormTextarea(mount, { slots: { error: "Error text" } });

			await expect(page.getByTestId("form-textarea").locator("textarea")).toHaveAttribute(
				"aria-invalid",
				"true",
			);
		});

		test("is not set without an error", async ({ mount, page }) => {
			await mountFormTextarea(mount);

			await expect(page.getByTestId("form-textarea").locator("textarea")).not.toHaveAttribute(
				"aria-invalid",
			);
		});
	});

	test.describe("supplementary information", () => {
		testSupplementaryInfo(mountFormTextarea, {
			/**
			 * Find the textarea whose supplementary text is being tested.
			 *
			 * @param  {object}  page
			 *     The current Playwright page.
			 *
			 * @returns  {object}
			 *     The textarea locator.
			 */
			ariaTarget: (page) => page.getByTestId("form-textarea").locator("textarea"),
		});
	});

	test.describe("styling hooks", () => {
		test("data-component is set on the root element", async ({ mount, page }) => {
			await mountFormTextarea(mount);

			await expect(page.getByTestId("form-textarea")).toHaveAttribute(
				"data-component",
				"form-textarea",
			);
		});

		test("data-invalid is set when the field has an error", async ({ mount, page }) => {
			await mountFormTextarea(mount, { slots: { error: "Error text" } });

			await expect(page.getByTestId("form-textarea")).toHaveAttribute("data-invalid");
		});

		test("data-invalid is not set without an error", async ({ mount, page }) => {
			await mountFormTextarea(mount);

			await expect(page.getByTestId("form-textarea")).not.toHaveAttribute("data-invalid");
		});
	});
});
