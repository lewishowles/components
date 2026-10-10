import { expect, test } from "@playwright/experimental-ct-vue";
import { createMount } from "@lewishowles/testing/playwright";

import CopyContent from "./copy-content.vue";

// Mount copy-content with sensible defaults for testing.
const mountCopyContent = createMount(CopyContent);

test.describe("copy-content", () => {
	test("renders a copy-content", async ({ mount, page }) => {
		await mountCopyContent(mount);

		await expect(page.getByTestId("copy-content")).toBeVisible();
	});

	test.describe("Interaction", () => {
		test("copies content to clipboard and shows success message", async ({ mount, page }) => {
			await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
			await mountCopyContent(mount, { props: { content: "Test content" } });

			await page.getByTestId("copy-content").click();

			// Confirm the button copied the expected text to the clipboard.
			const clipboardText = await page.evaluate(() => navigator.clipboard.readText());

			expect(clipboardText).toBe("Test content");
			await expect(page.getByTestId("copy-content-success")).toBeVisible();
			await expect(page.getByTestId("copy-content-label")).toHaveClass(/opacity-0/);
		});

		test("fades the success message out before hiding it", async ({ mount, page }) => {
			await page.emulateMedia({ reducedMotion: "no-preference" });
			await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
			await mountCopyContent(mount, { props: { content: "Test content" } });

			// Watch the success message through its exit transition.
			const success = page.getByTestId("copy-content-success");

			await expect(success).toHaveAttribute("data-state", "closed");
			await expect(success).toBeHidden();
			await page.getByTestId("copy-content").click();
			await expect(success).toBeVisible();

			// Capture visibility when the closing state first appears.
			const displayDuringExit = await success.evaluate(
				(element) =>
					new Promise((resolve) => {
						// Resolve when the exit state changes the element.
						const observer = new MutationObserver(() => {
							if (element.dataset.state !== "closed") {
								return;
							}

							observer.disconnect();

							requestAnimationFrame(() => {
								resolve(getComputedStyle(element).display);
							});
						});

						observer.observe(element, { attributes: true, attributeFilter: ["data-state"] });
					}),
			);

			expect(displayDuringExit).not.toBe("none");
			await expect(success).toHaveAttribute("aria-hidden", "true");
			await expect(success).toBeHidden();
		});

		test("shows error message when no content is provided", async ({ mount, page }) => {
			await mountCopyContent(mount, { props: { content: "" } });

			await page.getByTestId("copy-content").click();

			await expect(page.getByTestId("copy-content-error")).toBeVisible();
		});
	});

	test.describe("Styling hooks", () => {
		test("data-component is set on the root element", async ({ mount, page }) => {
			await mountCopyContent(mount);

			await expect(page.getByTestId("copy-content")).toHaveAttribute(
				"data-component",
				"copy-content",
			);
		});

		test("data-part is set on the label", async ({ mount, page }) => {
			await mountCopyContent(mount);

			await expect(page.getByTestId("copy-content-label")).toHaveAttribute("data-part", "label");
		});

		test("data-copied is set when the copy succeeds", async ({ mount, page }) => {
			await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
			await mountCopyContent(mount, { props: { content: "Test content" } });

			await page.getByTestId("copy-content").click();

			await expect(page.getByTestId("copy-content")).toHaveAttribute("data-copied", "true");
		});

		test("data-copied is not set by default", async ({ mount, page }) => {
			await mountCopyContent(mount);

			await expect(page.getByTestId("copy-content")).not.toHaveAttribute("data-copied");
		});
	});
});
