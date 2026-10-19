import { expect, test } from "@playwright/experimental-ct-vue";
import { createMount } from "@lewishowles/testing/playwright";

import PillBadge from "./pill-badge.vue";

// Mount a badge with a visible label.
const mountPillBadge = createMount(PillBadge, { slots: { default: "Pill label" } });

// The badge colours checked in the browser.
const colours = [
	{ name: "grey", classes: ["bg-grey-50"] },
	{ name: "red", classes: ["bg-red-50"] },
	{ name: "orange", classes: ["bg-orange-50"] },
	{ name: "yellow", classes: ["bg-yellow-50"] },
	{ name: "green", classes: ["bg-green-50"] },
	{ name: "teal", classes: ["bg-teal-50"] },
	{ name: "blue", classes: ["bg-blue-50"] },
	{ name: "indigo", classes: ["bg-indigo-50"] },
	{ name: "purple", classes: ["bg-purple-50"] },
	{ name: "pink", classes: ["bg-pink-50"] },
	{ name: "primary", classes: ["bg-primary-subtle"] },
	{ name: "danger", classes: ["bg-danger-subtle"] },
	{ name: "warning", classes: ["bg-warning-subtle"] },
	{ name: "success", classes: ["bg-success-subtle"] },
	{ name: "info", classes: ["bg-info-subtle"] },
];

test.describe("pill-badge", () => {
	test("renders a pill badge", async ({ mount, page }) => {
		await mountPillBadge(mount);

		await expect(page.getByTestId("pill-badge")).toBeVisible();
	});

	for (const { className, fontSize, name } of [
		{ name: "default", className: undefined, fontSize: 12 },
		{ name: "text-base", className: "text-base", fontSize: 16 },
	]) {
		test(`scales the ${name} badge spacing with its text`, async ({ mount, page }) => {
			await mountPillBadge(mount, { props: { class: className } });

			// The badge whose spacing is measured.
			const badge = page.getByTestId("pill-badge");

			// The badge's rendered text size, padding and gap in pixels.
			const spacing = await badge.evaluate((element) => {
				// The browser's resolved styles for the badge.
				const style = getComputedStyle(element);

				return {
					fontSize: Number.parseFloat(style.fontSize),
					paddingInline: Number.parseFloat(style.paddingInlineStart),
					paddingBlock: Number.parseFloat(style.paddingBlockStart),
					gap: Number.parseFloat(style.columnGap),
				};
			});

			expect(spacing.fontSize).toBe(fontSize);
			expect(spacing.paddingInline).toBeCloseTo(fontSize * 0.65, 1);
			expect(spacing.paddingBlock).toBeCloseTo(fontSize * 0.15, 1);
			expect(spacing.gap).toBeCloseTo(fontSize * 0.35, 1);
		});
	}

	for (const colour of colours) {
		test(`supports colour: ${colour.name}`, async ({ mount, page }) => {
			await mountPillBadge(mount, { colour: colour.name });

			for (const className of colour.classes) {
				await expect(page.getByTestId("pill-badge")).toHaveClass(new RegExp(className));
			}
		});
	}
});
