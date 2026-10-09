import { expect, test } from "@playwright/experimental-ct-vue";
import { testSupplementaryInfo } from "#test/ct/support/form-supplementary.js";
import { createMount, slotSvg } from "@lewishowles/testing/playwright";

import FormInput from "./form-input.vue";

// Mount the input with a fixed ID and a visible label.
const mountFormInput = createMount(FormInput, {
	props: { id: "id-abc" },
	slots: { default: "Your name" },
});

test.describe("form-input", () => {
	test("a text input is rendered", async ({ mount, page }) => {
		await mountFormInput(mount);

		// The mounted input.
		const formInput = page.getByTestId("form-input");

		await expect(formInput).toBeVisible();

		// The native text input.
		const inputElement = formInput.locator("input");

		await expect(inputElement).toHaveAttribute("id", "id-abc");
		await expect(inputElement).not.toHaveAttribute("type");

		// The visible label for the input.
		const labelElement = formInput.getByTestId("form-label");

		// The optional indicator appears only inside a form wrapper; this field
		// has no wrapper. See form-label.test.js for the wrapped case.
		await expect(labelElement).toHaveText("Your name");
		await expect(labelElement).toHaveAttribute("for", "id-abc");
	});

	test("the label can be visually hidden", async ({ mount, page }) => {
		await mountFormInput(mount, { props: { displayLabel: false } });

		// The visible label for the input.
		const labelElement = page.getByTestId("form-label");

		await expect(labelElement).toHaveClass(/sr-only/);
		await expect(labelElement.locator("..")).toHaveAttribute("data-part", "field");
	});

	test("additional attributes can be provided to the input", async ({ mount, page }) => {
		await mountFormInput(mount, {
			inputAttributes: { autocomplete: "given-name", type: "password" },
		});

		// The native text input.
		const inputElement = page.getByTestId("form-input").locator("input");

		await expect(inputElement).toHaveAttribute("autocomplete", "given-name");
		await expect(inputElement).toHaveAttribute("type", "password");
	});

	test.describe("supplementary information", () => {
		test("an introduction can be supplied", async ({ mount, page }) => {
			await mountFormInput(mount, { slots: { introduction: "Introductory text" } });

			// The introduction shown beneath the label.
			const introElement = page.getByTestId("form-input-introduction");

			await expect(introElement).toBeVisible();
			await expect(introElement).toHaveText("Introductory text");
		});

		testSupplementaryInfo(mountFormInput, {
			/**
			 * Find the input or group used for ARIA checks.
			 *
			 * @param  {import("@playwright/test").Page}  page
			 *     The page containing the mounted component.
			 *
			 * @returns  {import("@playwright/test").Locator}
			 *     The text input used for ARIA checks.
			 */
			ariaTarget: (page) => page.getByTestId("form-input").locator("input"),
		});
	});

	test.describe("aria-invalid", () => {
		test("is set when an error is provided", async ({ mount, page }) => {
			await mountFormInput(mount, { slots: { error: "Error text" } });

			await expect(page.getByTestId("form-input").locator("input")).toHaveAttribute(
				"aria-invalid",
				"true",
			);
		});

		test("is not set without an error", async ({ mount, page }) => {
			await mountFormInput(mount);

			await expect(page.getByTestId("form-input").locator("input")).not.toHaveAttribute(
				"aria-invalid",
			);
		});
	});

	test.describe("decoration", () => {
		test("an icon can be added to the start", async ({ mount, page }) => {
			await mountFormInput(mount, {
				slots: { prefix: slotSvg },
			});

			await expect(page.getByTestId("form-prefix").locator("svg")).toBeVisible();
		});

		test("an icon can be added to the end", async ({ mount, page }) => {
			await mountFormInput(mount, {
				slots: { suffix: slotSvg },
			});

			await expect(page.getByTestId("form-suffix").locator("svg")).toBeVisible();
		});

		test("text can be added to the start", async ({ mount, page }) => {
			await mountFormInput(mount, { slots: { prefix: "https://" } });

			// The prefix shown before the input.
			const prefixElement = page.getByTestId("form-prefix");

			await expect(prefixElement).toBeVisible();
			await expect(prefixElement).toHaveText("https://");
		});

		test("text can be added to the end", async ({ mount, page }) => {
			await mountFormInput(mount, { slots: { suffix: "mph" } });

			// The suffix shown after the input.
			const suffixElement = page.getByTestId("form-suffix");

			await expect(suffixElement).toBeVisible();
			await expect(suffixElement).toHaveText("mph");
		});
	});

	test.describe("sizing", () => {
		test("keeps icon decorations the same height as the input at small text size", async ({
			mount,
			page,
		}) => {
			await mountFormInput(mount, {
				props: { class: "text-sm" },
				slots: { prefix: slotSvg, suffix: slotSvg },
			});

			await expectDecorationsToMatchInputHeight(page);
		});

		test("keeps text decorations the same height as the input at small text size", async ({
			mount,
			page,
		}) => {
			await mountFormInput(mount, {
				props: { class: "text-sm" },
				slots: { prefix: "https://", suffix: "mph" },
			});

			await expectDecorationsToMatchInputHeight(page);
		});
	});

	test.describe("styling hooks", () => {
		test("data-component is set on the root element", async ({ mount, page }) => {
			await mountFormInput(mount);

			await expect(page.getByTestId("form-input")).toHaveAttribute("data-component", "form-input");
		});

		test("data-invalid is set when the field has an error", async ({ mount, page }) => {
			await mountFormInput(mount, { slots: { error: "Error text" } });

			await expect(page.getByTestId("form-input")).toHaveAttribute("data-invalid");
		});

		test("data-invalid is not set without an error", async ({ mount, page }) => {
			await mountFormInput(mount);

			await expect(page.getByTestId("form-input")).not.toHaveAttribute("data-invalid");
		});
	});
});

/**
 * Check that both field decorations use the input's height.
 *
 * @param  {import("@playwright/test").Page}  page
 *     The page containing the mounted form input.
 *
 * @returns  {Promise<void>}
 *     Resolves when both decorations match the input height.
 */
async function expectDecorationsToMatchInputHeight(page) {
	// The mounted input.
	const formInput = page.getByTestId("form-input");
	// The native text input.
	const inputElement = formInput.locator("input");
	// The position and size of the input.
	const inputBounds = await inputElement.boundingBox();

	// The position and size of the prefix.
	const prefixBounds = await page.getByTestId("form-prefix").boundingBox();
	// The position and size of the suffix.
	const suffixBounds = await page.getByTestId("form-suffix").boundingBox();

	expect(inputBounds).not.toBeNull();
	expect(prefixBounds).not.toBeNull();
	expect(suffixBounds).not.toBeNull();

	expect(prefixBounds?.height).toBe(inputBounds?.height);
	expect(suffixBounds?.height).toBe(inputBounds?.height);
}
