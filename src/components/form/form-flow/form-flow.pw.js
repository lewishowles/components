import { expect, test } from "@playwright/experimental-ct-vue";
import { createMount } from "@lewishowles/testing/playwright";

import FormFlowFixture from "./form-flow.fixture.vue";
import FormFlowEmptyFixture from "./form-flow-empty.fixture.vue";
import FormFlowErrorRoutingFixture from "./form-flow-error-routing.fixture.vue";
import FormFlowFocusFixture from "./form-flow-focus.fixture.vue";
import FormFlowReviewFixture from "./form-flow-review.fixture.vue";

// Mount the baseline two-screen flow for navigation and progress checks.
const mountFormFlow = createMount(FormFlowFixture);
// Mount a flow with removable screens for empty-state checks.
const mountEmptyFormFlow = createMount(FormFlowEmptyFixture);

// Mount a flow with controls for final-error focus checks.
const mountErrorRoutingFormFlow = createMount(FormFlowErrorRoutingFixture);

// Mount a flow with an autoFocus field for focus-target checks.
const mountFocusFormFlow = createMount(FormFlowFocusFixture);

// Mount a flow with answer review and final submission.
const mountReviewFormFlow = createMount(FormFlowReviewFixture);

test.describe("form-flow", () => {
	test.describe("navigation", () => {
		test("shows only the first screen initially", async ({ mount, page }) => {
			await mountFormFlow(mount);

			await expect(
				page.getByTestId("form-screen").filter({ has: page.getByText("Email address") }),
			).toBeVisible();
			await expect(page.getByText("Display name")).toBeHidden();
			await expect(page.getByTestId("form-screen-title")).not.toBeFocused();
		});

		test("screens can be navigated", async ({ mount, page }) => {
			await mountFormFlow(mount);

			await page.getByTestId("form-flow-continue-button").click();
			await expect(page.getByText("Display name")).toBeVisible();

			await page.getByTestId("form-flow-back-button").click();
			await expect(page.getByText("Email address")).toBeVisible();
		});

		test("supports review, Change navigation, back navigation, and final submission", async ({
			mount,
			page,
		}) => {
			await mountReviewFormFlow(mount);

			await page.getByTestId("form-flow-continue-button").click();
			await page.getByLabel("Display name", { exact: true }).fill("Taylor");
			await expect(page.getByTestId("form-flow-continue-button")).toHaveText("Continue");
			await page.getByTestId("form-flow-continue-button").click();

			// The review destination displays answers before final submission.
			const review = page.getByTestId("form-flow-review");

			await expect(review).toBeVisible();
			await expect(review).toContainText("Review your answers");
			await expect(review).toContainText("Taylor");
			await expect(page.getByTestId("form-flow-continue-button")).toHaveText("Submit application");
			await expect(page.getByTestId("form-flow-review-title")).toBeFocused();

			await page.getByRole("button", { name: "Change Display name on Profile details" }).click();
			await expect(page.getByLabel("Display name", { exact: true })).toBeFocused();

			await page.getByTestId("form-flow-continue-button").click();
			await page.getByTestId("form-flow-back-button").click();
			await expect(page.getByTestId("form-screen-title")).toBeFocused();

			await page.getByTestId("form-flow-continue-button").click();
			await page.getByTestId("form-flow-continue-button").click();
			await expect(page.getByTestId("form-flow-review-submitted")).toBeVisible();
		});

		test("navigates to and focuses an earlier screen field from review", async ({
			mount,
			page,
		}) => {
			await mountReviewFormFlow(mount);

			await page.getByTestId("form-flow-continue-button").click();
			await page.getByLabel("Display name", { exact: true }).fill("Taylor");
			await page.getByTestId("form-flow-continue-button").click();

			await page.getByRole("button", { name: "Change Email address on Account details" }).click();

			await expect(page.getByText("Email address")).toBeVisible();
			await expect(page.getByLabel("Email address", { exact: true })).toBeFocused();
		});
	});

	test.describe("progress", () => {
		test("shows descriptive numeric progress without navigation controls", async ({
			mount,
			page,
		}) => {
			await mountFormFlow(mount);

			// The step indicator reports progress without navigation controls.
			const progress = page.getByTestId("step-indicator");

			await expect(progress).toHaveRole("progressbar");
			await expect(progress).toContainText("Account details");
			await expect(progress).toContainText("Step 1 of 2");
			await expect(progress.locator("a, button")).toHaveCount(0);

			await page.getByTestId("form-flow-continue-button").click();

			await expect(progress).toContainText("Profile details");
			await expect(progress).toContainText("Step 2 of 2");
		});
	});

	test.describe("actions", () => {
		test("renders the layout and forwarded action slots", async ({ mount, page }) => {
			await mountFormFlow(mount, { props: { layoutClasses: "gap-y-4" } });

			await expect(page.getByTestId("form-layout")).toHaveClass(/gap-y-4/);
			await expect(page.getByTestId("form-actions")).toContainText("Flow actions");
			await expect(page.getByTestId("flow-secondary-action")).toBeVisible();
			await expect(page.getByTestId("flow-tertiary-action")).toBeVisible();
		});
	});

	test.describe("focus management", () => {
		test.describe("auto-focus", () => {
			test("focuses the configured autoFocus field", async ({ mount, page }) => {
				await mountFocusFormFlow(mount);

				await page.getByTestId("form-flow-continue-button").click();

				await expect(page.getByLabel("Second answer", { exact: true })).toBeFocused();
			});

			test("focuses the screen title when autoFocus is not configured", async ({ mount, page }) => {
				await mountFormFlow(mount);
				await page.getByTestId("form-flow-continue-button").click();

				await expect(page.getByTestId("form-screen-title")).toBeFocused();
			});

			test.describe("narrow viewport", () => {
				test.use({ viewport: { width: 500, height: 400 } });

				test("scrolls an off-screen autoFocus field, and its label, into view", async ({
					mount,
					page,
				}) => {
					await mountFocusFormFlow(mount);

					// The flow is moved off-screen to test focus scrolling.
					const formFlow = page.getByTestId("form-flow");

					await formFlow.evaluate((element) => {
						element.style.marginBlock = "200vh";
						window.scrollTo(
							0,
							element.getBoundingClientRect().top + window.scrollY + window.innerHeight,
						);
					});
					await expect
						.poll(() => formFlow.evaluate((element) => element.getBoundingClientRect().top))
						.toBeLessThan(0);

					await page.getByTestId("form-flow-continue-button").evaluate((button) => button.click());

					// The second answer receives focus after the screen change.
					const secondAnswer = page.getByLabel("Second answer", { exact: true });

					// The field wrapper must scroll together with its label.
					const secondAnswerField = page
						.locator('[data-part="field"]')
						.filter({ has: secondAnswer });

					// The label remains visible above the focused control.
					const secondAnswerLabel = page.getByText("Second answer", { exact: true });

					await expect(secondAnswer).toBeFocused();
					await expect(secondAnswerField).toBeInViewport({ ratio: 1 });
					await expect(secondAnswerLabel).toBeInViewport({ ratio: 1 });
					await expect
						.poll(() =>
							secondAnswerField.evaluate((element) =>
								Math.round(element.getBoundingClientRect().top),
							),
						)
						.toBeLessThanOrEqual(1);
				});
			});

			test.describe("wide viewport", () => {
				test.use({ viewport: { width: 1280, height: 720 } });

				test("does not force a visible autoFocus field to the viewport top", async ({
					mount,
					page,
				}) => {
					await mountFocusFormFlow(mount);

					await page.addStyleTag({
						content: "[data-test='form-flow-focus-spacer'] { display: none; }",
					});

					// A visible field should preserve the scroll position.
					const initialScrollPosition = await page.evaluate(() => window.scrollY);

					await page.getByTestId("form-flow-continue-button").evaluate((button) => button.click());

					// The second answer receives focus after the screen change.
					const secondAnswer = page.getByLabel("Second answer", { exact: true });

					// The wrapper remains visible without forced scrolling.
					const secondAnswerField = page
						.locator('[data-part="field"]')
						.filter({ has: secondAnswer });

					await expect(secondAnswer).toBeFocused();
					await expect(secondAnswerField).toBeInViewport({ ratio: 1 });
					await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(initialScrollPosition);
				});
			});
		});

		test("does not scroll the flow when its top is visible after a screen change", async ({
			mount,
			page,
		}) => {
			await mountFormFlow(mount);

			// The flow's top edge stays visible after the screen changes.
			const formFlow = page.getByTestId("form-flow");
			// The Continue action triggers the focus and scrolling path.
			const continueButton = page.getByTestId("form-flow-continue-button");

			await formFlow.evaluate((element) => {
				element.style.marginBlock = "200vh";
				// The initial scroll leaves the flow top inside the viewport.
				const flowTop = element.getBoundingClientRect().top + window.scrollY;

				window.scrollTo(0, flowTop - 100);
			});

			await expect
				.poll(() => formFlow.evaluate((element) => element.getBoundingClientRect().top))
				.toBe(100);

			// The scroll position is compared after navigation.
			const scrollPosition = await page.evaluate(() => window.scrollY);

			await continueButton.evaluate((button) => button.click());
			await expect(page.getByText("Display name")).toBeVisible();
			await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(scrollPosition);
		});

		test("scrolls the flow to the viewport top when its top is off-screen after a screen change", async ({
			mount,
			page,
		}) => {
			await mountFormFlow(mount);

			// The flow starts above the viewport before focus moves.
			const formFlow = page.getByTestId("form-flow");
			// The Continue action triggers the focus and scrolling path.
			const continueButton = page.getByTestId("form-flow-continue-button");

			await formFlow.evaluate((element) => {
				element.style.marginBlock = "200vh";
				window.scrollTo(
					0,
					element.getBoundingClientRect().top + window.scrollY + window.innerHeight,
				);
			});

			await expect
				.poll(() => formFlow.evaluate((element) => element.getBoundingClientRect().top))
				.toBeLessThan(0);
			await continueButton.evaluate((button) => button.click());
			await expect(page.getByText("Display name")).toBeVisible();
			await expect
				.poll(() => formFlow.evaluate((element) => element.getBoundingClientRect().top))
				.toBe(0);
		});

		test("focuses the error summary before the first invalid current field", async ({
			mount,
			page,
		}) => {
			await mountFormFlow(mount);

			// The first field is cleared to produce a validation error.
			const email = page.getByLabel("Email address", { exact: true });

			await email.fill("");
			await expect(email).toHaveValue("");
			await page.getByTestId("form-flow-continue-button").click();

			// Validation moves focus to the shared error summary.
			const errorSummary = page.getByTestId("form-flow-error-summary");

			await expect(errorSummary).toBeVisible();
			await expect(errorSummary).toBeFocused();
		});

		test("moves focus to the first visible screen field after final validation fails", async ({
			mount,
			page,
		}) => {
			await mountErrorRoutingFormFlow(mount);

			await page.getByTestId("form-flow-continue-button").click();
			await page.getByTestId("invalidate-first-field").click();
			await page.getByTestId("form-flow-continue-button").click();

			await expect(page.getByLabel("First answer", { exact: true })).toBeVisible();
			await expect(page.getByTestId("form-flow-error-summary")).toBeFocused();
		});

		test("shows root final errors in the flow summary and focuses it", async ({ mount, page }) => {
			await mountErrorRoutingFormFlow(mount);

			await page.getByTestId("form-flow-continue-button").click();
			await page.getByTestId("show-root-error").click();
			await page.getByTestId("form-flow-continue-button").click();

			// Root errors also appear in the shared error summary.
			const errorSummary = page.getByTestId("form-flow-error-summary");

			await expect(errorSummary).toBeVisible();
			await expect(errorSummary).toContainText("The form is not ready to submit");
			await expect(errorSummary).toBeFocused();
		});
	});

	test.describe("empty state", () => {
		test("shows an accessible empty state when all screens are removed", async ({
			mount,
			page,
		}) => {
			await mountEmptyFormFlow(mount);

			// The fixture removes every visible screen on demand.
			const removeScreensButton = page.getByTestId("remove-form-flow-screens");

			await removeScreensButton.click();

			// The flow announces its empty state after removal.
			const emptyState = page.getByTestId("form-flow-empty");

			await expect(emptyState).toBeVisible();
			await expect(emptyState).toHaveRole("status");
			await expect(emptyState).toHaveAttribute("aria-live", "polite");
			await expect(emptyState).toContainText("No screens are available.");
			await expect(removeScreensButton).toBeFocused();
			await expect(page.getByTestId("form-flow-continue-button")).not.toBeAttached();
		});
	});
});
