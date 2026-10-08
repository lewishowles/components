import { expect, test } from "@playwright/experimental-ct-vue";
import { createMount } from "@lewishowles/testing/playwright";

import FloatingDetails from "./floating-details.vue";
import FloatingDetailsInTable from "./floating-details.fixture.vue";

// The slot content shared by these tests.
const defaultSlots = { summary: "Summary label", default: "Details content" };
// The mount with the default summary and panel content.
const mountFloatingDetails = createMount(FloatingDetails, { slots: defaultSlots });
// The mount used to check floating details inside a table.
const mountInTable = createMount(FloatingDetailsInTable);

test.describe("floating-details", () => {
	test("a summary is rendered", async ({ mount, page }) => {
		await mountFloatingDetails(mount);

		await expect(page.getByTestId("floating-details")).toBeVisible();
		await expect(page.getByTestId("floating-details")).not.toHaveAttribute("open");
		await expect(page.getByTestId("floating-details-summary")).toBeVisible();
	});

	test.describe("details", () => {
		test("fades the panel in on every wide-screen open and hides it as soon as it closes", async ({
			mount,
			page,
		}) => {
			await page.emulateMedia({ reducedMotion: "no-preference" });
			await page.setViewportSize({ width: 1200, height: 800 });
			await mountFloatingDetails(mount);

			// The disclosure element checked for its open state.
			const details = page.getByTestId("floating-details");
			// The disclosure trigger used for this interaction check.
			const summary = page.getByTestId("floating-details-summary");
			// The floating panel checked for placement and state.
			const panel = page.getByTestId("floating-details-content");

			await summary.click();
			await expect(panel).toBeVisible();
			await expect(panel).toHaveCSS("opacity", "1");

			// The transition properties checked when the panel opens.
			const transitionProperties = await panel.evaluate((element) => ({
				panel: getComputedStyle(element).transitionProperty,
				content: getComputedStyle(element.parentElement, "::details-content").transitionProperty,
			}));

			expect(transitionProperties.panel).toContain("opacity");
			expect(transitionProperties.content).not.toContain("content-visibility");

			await summary.click();

			expect(await panel.isVisible()).toBe(false);

			await expect
				.poll(() => panel.evaluate((element) => getComputedStyle(element).opacity))
				.toBe("0");

			await expect(details).not.toHaveAttribute("open");
			await expect(summary).toBeVisible();

			// The panel opacity checked after reopening.
			const secondOpenOpacity = await panel.evaluate((element) => {
				element.parentElement.querySelector("summary").click();

				return getComputedStyle(element).opacity;
			});

			expect(secondOpenOpacity).toBe("0");
			await expect(details).toHaveAttribute("open");
			await expect(panel).toHaveCSS("opacity", "1");
		});

		test("details can be toggled", async ({ mount, page }) => {
			await mountFloatingDetails(mount);

			await page.getByTestId("floating-details-summary").click();
			await expect(page.getByTestId("floating-details")).toHaveAttribute("open");
			await expect(page.getByTestId("floating-details-content")).toBeVisible();
			await expect(page.getByTestId("floating-details-content")).toHaveClass(/fixed/);

			await page.getByTestId("floating-details-summary").click();
			await expect(page.getByTestId("floating-details")).not.toHaveAttribute("open");
		});

		test("details can be opened by default", async ({ mount, page }) => {
			await mountFloatingDetails(mount, { open: true });

			await expect(page.getByTestId("floating-details")).toHaveAttribute("open");

			await page.getByTestId("floating-details-summary").click();
			await expect(page.getByTestId("floating-details")).not.toHaveAttribute("open");
		});
	});

	test.describe("icons", () => {
		test("an icon is shown at the end by default", async ({ mount, page }) => {
			await mountFloatingDetails(mount);

			await expect(page.getByTestId("floating-details-icon-start")).not.toBeAttached();
			await expect(page.getByTestId("floating-details-icon-end")).toBeVisible();
		});

		test("an icon can be placed at the start", async ({ mount, page }) => {
			await mountFloatingDetails(mount, { iconAtStart: true });

			await expect(page.getByTestId("floating-details-icon-start")).toBeVisible();
			await expect(page.getByTestId("floating-details-icon-end")).not.toBeAttached();
		});

		test("the summary icon can be hidden", async ({ mount, page }) => {
			await mountFloatingDetails(mount, { includeIcon: false });

			await expect(page.getByTestId("floating-details-icon-end")).not.toBeAttached();
			await expect(page.getByTestId("floating-details-icon-start")).not.toBeAttached();
		});
	});

	test.describe("slot props", () => {
		test("the close slot prop dismisses the panel", async ({ mount, page }) => {
			await mountInTable(mount);

			await page.getByTestId("floating-details-summary").click();
			await expect(page.getByTestId("floating-details")).toHaveAttribute("open");

			await page.getByTestId("close-button").click();
			await expect(page.getByTestId("floating-details")).not.toHaveAttribute("open");
		});
	});

	test.describe("positioning", () => {
		test("opens below the trigger by default", async ({ mount, page }) => {
			await mountFloatingDetails(mount);

			await page.getByTestId("floating-details-summary").click();

			// The floating panel checked for placement and state.
			const panel = page.getByTestId("floating-details-content");
			// The computed top position checked after placement.
			const panelTop = await panel.evaluate((element) => getComputedStyle(element).top);

			expect(panelTop).not.toBe("auto");
		});

		test("flips above when the trigger is near the bottom of the viewport", async ({
			mount,
			page,
		}) => {
			await mountFloatingDetails(mount);

			// The top margin moves the summary near the viewport bottom. With
			// less space below than the panel needs, the panel flips above the
			// summary.
			await page.getByTestId("floating-details").evaluate((el) => {
				el.style.marginTop = "calc(100vh - 80px)";
			});

			await page.getByTestId("floating-details-summary").click();

			// The floating panel checked for placement and state.
			const panel = page.getByTestId("floating-details-content");
			// The computed bottom position checked after placement.
			const panelBottom = await panel.evaluate((element) => getComputedStyle(element).bottom);

			expect(panelBottom).not.toBe("auto");
		});
	});

	test.describe("scrolling tables", () => {
		// A scroll distance that moves the trigger through the overflow while
		// leaving room beside it for the panel. Scrolling fully would carry the
		// trigger back towards the viewport edge it is aligned away from, where
		// the panel no longer fits and flips to the opposite alignment.
		const scrollDistance = 200;

		test("keeps the panel outside the table scroll height", async ({ mount, page }) => {
			await mountInTable(mount);

			// The table scroll area used for the overflow check.
			const scrollRegion = page.getByTestId("data-table-scroll-region");

			await page.getByTestId("floating-details-summary").click();
			await expect(page.getByTestId("floating-details-content")).toBeVisible();
			await scrollRegion.evaluate((element) => {
				element.scrollLeft = element.scrollWidth;
			});

			// The scroll area's dimensions used for the overflow check.
			const scrollSize = await scrollRegion.evaluate((element) => ({
				clientHeight: element.clientHeight,
				scrollHeight: element.scrollHeight,
			}));

			expect(scrollSize.scrollHeight).toBe(scrollSize.clientHeight);
		});

		test("aligns its end edge with the summary trigger", async ({ mount, page }) => {
			await mountInTable(mount);

			// The table scroll area used for the overflow check.
			const scrollRegion = page.getByTestId("data-table-scroll-region");

			await page.getByTestId("floating-details-summary").click();
			await expect(page.getByTestId("floating-details-content")).toBeVisible();
			await scrollRegion.evaluate((element, distance) => {
				element.scrollLeft = distance;
			}, scrollDistance);

			await expect
				.poll(() =>
					page.evaluate(() => {
						// The floating panel checked for placement and state.
						const panel = document.querySelector('[data-test="floating-details-content"]');
						// The trigger used to compare panel alignment.
						const summary = document.querySelector('[data-test="floating-details-summary"]');

						return Math.abs(
							panel.getBoundingClientRect().right - summary.getBoundingClientRect().right,
						);
					}),
				)
				.toBeLessThan(1);
		});

		test("aligns its start edge with the summary trigger in RTL", async ({ mount, page }) => {
			await page.evaluate(() => {
				document.documentElement.dir = "rtl";
			});
			await mountInTable(mount, { align: "start" });

			// The table scroll area used for the overflow check.
			const scrollRegion = page.getByTestId("data-table-scroll-region");

			await page.getByTestId("floating-details-summary").click();
			await expect(page.getByTestId("floating-details-content")).toBeVisible();
			// Chromium reports an RTL container's scrollLeft as 0 at its right
			// edge and negative as it scrolls left, so negate the distance. The
			// assertion below catches a positive value clamped to 0, which
			// would leave the table unscrolled.
			await scrollRegion.evaluate((element, distance) => {
				element.scrollLeft = distance;
			}, -scrollDistance);
			expect(await scrollRegion.evaluate((element) => element.scrollLeft)).toBeLessThan(0);

			await expect
				.poll(() =>
					page.evaluate(() => {
						// The floating panel checked for placement and state.
						const panel = document.querySelector('[data-test="floating-details-content"]');
						// The trigger used to compare panel alignment.
						const summary = document.querySelector('[data-test="floating-details-summary"]');

						return Math.abs(
							panel.getBoundingClientRect().right - summary.getBoundingClientRect().right,
						);
					}),
				)
				.toBeLessThan(1);

			// Also check the left edge, since the right-edge check can pass
			// when the panel hangs off the left of the viewport.
			const panelLeft = await page.evaluate(
				() =>
					document.querySelector('[data-test="floating-details-content"]').getBoundingClientRect()
						.left,
			);

			expect(panelLeft).toBeGreaterThanOrEqual(0);
		});

		test("tracks the summary trigger while the table scrolls", async ({ mount, page }) => {
			await mountInTable(mount);

			// The floating panel checked for placement and state.
			const panel = page.getByTestId("floating-details-content");
			// The table scroll area used for the overflow check.
			const scrollRegion = page.getByTestId("data-table-scroll-region");
			// The disclosure trigger used for this interaction check.
			const summary = page.getByTestId("floating-details-summary");

			await summary.click();
			await expect(panel).toBeVisible();
			await scrollRegion.evaluate((element) => {
				element.scrollLeft = element.scrollWidth;
			});

			await expect
				.poll(() =>
					page.evaluate(() => {
						// The floating panel checked for placement and state.
						const panel = document.querySelector('[data-test="floating-details-content"]');
						// The trigger used to compare panel alignment.
						const summary = document.querySelector('[data-test="floating-details-summary"]');

						return Math.min(
							Math.abs(panel.getBoundingClientRect().left - summary.getBoundingClientRect().left),
							Math.abs(panel.getBoundingClientRect().right - summary.getBoundingClientRect().right),
						);
					}),
				)
				.toBeLessThan(1);
		});
	});

	test.describe("interaction", () => {
		test.describe("closeWithEscape", () => {
			test("Escape closes the panel and returns focus to the summary", async ({ mount, page }) => {
				await mountFloatingDetails(mount, {
					slots: {
						default: '<a href="#" data-test="focusable-content">Focusable content</a>',
					},
				});

				await page.getByTestId("floating-details-summary").click();
				await page.getByTestId("focusable-content").click();
				await expect(page.getByTestId("focusable-content")).toBeFocused();

				await page.keyboard.press("Escape");

				await expect(page.getByTestId("floating-details-summary")).toBeFocused();
			});

			test("when closeWithEscape is false, Escape does not close the panel", async ({
				mount,
				page,
			}) => {
				await mountFloatingDetails(mount, {
					props: { closeWithEscape: false },
				});

				await page.getByTestId("floating-details-summary").click();
				await expect(page.getByTestId("floating-details")).toHaveAttribute("open");

				await page.keyboard.press("Escape");

				await expect(page.getByTestId("floating-details")).toHaveAttribute("open");
			});
		});

		test("the panel can be closed by clicking outside", async ({ mount, page }) => {
			await mountFloatingDetails(mount);

			await page.evaluate(() => {
				// The outside click target added to the page.
				const element = document.createElement("div");

				element.setAttribute("data-test", "click-target");
				element.textContent = "Click target";
				document.body.appendChild(element);
			});

			await page.getByTestId("floating-details-summary").click();
			await expect(page.getByTestId("floating-details")).toHaveAttribute("open");

			await page.getByTestId("click-target").click();
			await expect(page.getByTestId("floating-details")).not.toHaveAttribute("open");

			await page.evaluate(() => {
				document.querySelector("[data-test='click-target']")?.remove();
			});
		});
	});
});

test.describe("narrow viewport", () => {
	test.use({ viewport: { width: 1023, height: 800 } });

	test("opens as a labelled bottom sheet", async ({ mount, page }) => {
		await mountFloatingDetails(mount);

		await page.getByTestId("floating-details-summary").click();

		// The narrow-screen sheet checked by this assertion.
		const sheet = page.getByTestId("floating-details-sheet");

		await expect(sheet).toBeVisible();
		await expect(sheet).toHaveAttribute("aria-modal", "true");
		await expect(sheet).toHaveAttribute("aria-label", "Summary label");

		// The sheet dimensions checked against the viewport.
		const layout = await sheet.evaluate((element) => {
			// The computed sheet styles used for layout assertions.
			const styles = getComputedStyle(element);

			return {
				bottom: styles.bottom,
				left: styles.left,
				maxHeight: styles.maxHeight,
				overflowY: styles.overflowY,
				position: styles.position,
				right: styles.right,
			};
		});

		expect(layout).toEqual({
			bottom: "0px",
			left: "0px",
			maxHeight: "720px",
			overflowY: "hidden",
			position: "fixed",
			right: "0px",
		});
	});

	test("scrolls tall content inside the sheet before the page", async ({ mount, page }) => {
		await mountFloatingDetails(mount, {
			slots: {
				default: '<div style="height: 1200px">Tall details content</div>',
			},
		});

		await page.getByTestId("floating-details-summary").click();

		// The narrow-screen sheet checked by this assertion.
		const sheet = page.getByTestId("floating-details-sheet");
		// The sheet body checked for scroll behaviour.
		const body = sheet.locator(".modal-dialog-body");

		await body.hover();
		await page.mouse.wheel(0, 500);
		await expect.poll(() => body.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
		expect(await page.evaluate(() => window.scrollY)).toBe(0);
	});

	test("dismisses with Escape and restores focus to the summary", async ({ mount, page }) => {
		await mountFloatingDetails(mount);

		// The disclosure trigger used for this interaction check.
		const summary = page.getByTestId("floating-details-summary");
		// The narrow-screen sheet checked by this assertion.
		const sheet = page.getByTestId("floating-details-sheet");

		await summary.click();
		await expect(sheet).toBeVisible();
		await page.keyboard.press("Escape");

		await expect(sheet).not.toBeVisible();
		await expect(summary).toBeFocused();
	});

	test("ignores backdrop clicks and dismisses from its close button", async ({ mount, page }) => {
		await mountFloatingDetails(mount);

		// The disclosure element checked for its open state.
		const details = page.getByTestId("floating-details");
		// The disclosure trigger used for this interaction check.
		const summary = page.getByTestId("floating-details-summary");
		// The narrow-screen sheet checked by this assertion.
		const sheet = page.getByTestId("floating-details-sheet");
		// The sheet control used to check dismissal.
		const closeButton = page.getByRole("button", { name: "Close dialog" });

		await summary.click();
		await expect(sheet).toBeVisible();
		await page.mouse.click(1, 1);

		await expect(sheet).toBeVisible();
		await expect(details).toHaveAttribute("open");
		await expect(closeButton).toBeVisible();

		await closeButton.click();

		await expect(sheet).not.toBeVisible();
		await expect(details).not.toHaveAttribute("open");
		await expect(summary).toBeFocused();
	});

	test("dismisses when a link is activated", async ({ mount, page }) => {
		await mountFloatingDetails(mount, {
			slots: {
				default: '<a href="#" data-test="sheet-link">Visit account</a>',
			},
		});

		// The disclosure trigger used for this interaction check.
		const summary = page.getByTestId("floating-details-summary");
		// The narrow-screen sheet checked by this assertion.
		const sheet = page.getByTestId("floating-details-sheet");

		await summary.click();
		await page.getByTestId("sheet-link").click();

		await expect(sheet).not.toBeVisible();
		await expect(summary).toBeFocused();
	});

	test("keeps one live content tree when the viewport crosses the breakpoint", async ({
		mount,
		page,
	}) => {
		await mountFloatingDetails(mount, {
			slots: {
				default: '<label>Value <input data-test="stateful-input" /></label>',
			},
		});

		await page.getByTestId("floating-details-summary").click();
		await page.getByTestId("stateful-input").fill("preserved");
		await expect(page.getByTestId("stateful-input")).toHaveCount(1);

		await page.setViewportSize({ width: 1200, height: 800 });
		await expect(page.getByTestId("floating-details-content")).toBeVisible();
		await expect(page.getByTestId("stateful-input")).toHaveValue("preserved");
		await expect(page.getByTestId("stateful-input")).toHaveCount(1);

		await page.setViewportSize({ width: 1023, height: 800 });
		await expect(page.getByTestId("floating-details-sheet")).toBeVisible();
		await expect(page.getByTestId("stateful-input")).toHaveValue("preserved");
		await expect(page.getByTestId("stateful-input")).toHaveCount(1);
	});
});

test.describe("styling hooks", () => {
	test("data-component is set on the root element", async ({ mount, page }) => {
		await mountFloatingDetails(mount);

		await expect(page.getByTestId("floating-details")).toHaveAttribute(
			"data-component",
			"floating-details",
		);
	});
});
