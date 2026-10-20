import { expect, test } from "@playwright/experimental-ct-vue";
import { createMount } from "@lewishowles/testing/playwright";

import ExpandableText from "./expandable-text.vue";

// Mounts expandable-text from props alone, or from props and slots.
const mountExpandableText = createMount(ExpandableText);

test.describe("expandable-text", () => {
	test("shows only short or empty text without a button", async ({ mount, page }) => {
		await mountExpandableText(mount, { text: "Short text", maxLength: 20 });

		await expect(page.getByTestId("expandable-text-text")).toHaveText("Short text");
		await expect(page.getByTestId("expandable-text-toggle")).not.toBeAttached();

		await mountExpandableText(mount, { text: "" });

		// The latest mount is empty even if the test runner keeps the first
		// mount.
		const empty = page.getByTestId("expandable-text").last();

		await expect(empty.getByTestId("expandable-text-text")).toBeEmpty();
		await expect(empty.getByTestId("expandable-text-toggle")).not.toBeAttached();
	});

	test("reveals exact text with Enter and collapses it with Space", async ({ mount, page }) => {
		await mountExpandableText(mount, { text: "  Hello world again  ", maxLength: 8 });

		// The control stays focused while its label and expanded state change.
		const toggle = page.getByTestId("expandable-text-toggle");

		await expect(page.getByTestId("expandable-text-text")).toHaveText("Hello");
		await expect(toggle).toHaveRole("button", { name: "Show more" });
		await expect(toggle).toHaveAttribute("aria-expanded", "false");

		await toggle.focus();
		await page.keyboard.press("Enter");

		await expect(toggle).toBeFocused();
		await expect(toggle).toHaveRole("button", { name: "Show less" });
		await expect(toggle).toHaveAttribute("aria-expanded", "true");
		await expect(page.getByTestId("expandable-text-text")).toHaveJSProperty(
			"textContent",
			"  Hello world again  ",
		);

		await page.keyboard.press("Space");

		await expect(toggle).toBeFocused();
		await expect(toggle).toHaveAttribute("aria-expanded", "false");
		await expect(page.getByTestId("expandable-text-text")).toHaveText("Hello");
	});

	test("uses custom labels for both states", async ({ mount, page }) => {
		await mountExpandableText(mount, {
			props: { text: "Hello world again", maxLength: 8 },
			slots: { "show-more-label": "Read on", "show-less-label": "Read less" },
		});

		// The custom label is also the button's accessible name.
		const toggle = page.getByTestId("expandable-text-toggle");

		await expect(toggle).toHaveRole("button", { name: "Read on" });

		await toggle.click();

		await expect(toggle).toHaveRole("button", { name: "Read less" });
	});

	test("shows a long preview for visual review", async ({ mount, page }) => {
		await mountExpandableText(mount, {
			text: "A readable preview keeps a long paragraph from crowding the surrounding content while still letting people read the complete text when they need it.",
			maxLength: 75,
		});

		await expect(page.getByTestId("expandable-text")).toBeVisible();
		await expect(page.getByTestId("expandable-text-toggle")).toHaveRole("button", {
			name: "Show more",
		});
	});
});
