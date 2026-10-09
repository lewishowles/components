import { expect, test } from "@playwright/experimental-ct-vue";
import { createMount } from "@lewishowles/testing/playwright";

import FieldWrapper from "./fragments/field-wrapper/field-wrapper.vue";
import FormActions from "./form-actions/form-actions.vue";
import FormError from "./fragments/form-error/form-error.vue";
import FormErrorSummary from "./fragments/form-error-summary/form-error-summary.vue";
import FormHelp from "./fragments/form-help/form-help.vue";
import FormLabel from "./form-label/form-label.vue";
import FormLayout from "./form-layout/form-layout.vue";
import FormPrefix from "./fragments/form-prefix/form-prefix.vue";
import FormSubmitFeedback from "./fragments/form-submit-feedback/form-submit-feedback.vue";
import FormSuffix from "./fragments/form-suffix/form-suffix.vue";
import FormSupplementary from "./fragments/form-supplementary/form-supplementary.vue";

// Mount the shared wrapper with field content.
const mountFieldWrapper = createMount(FieldWrapper, { slots: { default: "Field" } });
// Mount the action container with a placeholder form.
const mountFormActions = createMount(FormActions, { slots: { default: "Form placeholder" } });
// Mount a field error with its message.
const mountFormError = createMount(FormError, { slots: { default: "Error message" } });

// Mount a summary with one linked validation error.
const mountFormErrorSummary = createMount(FormErrorSummary, {
	props: {
		errors: [{ fieldName: "name", id: "id-abc", message: "Enter your name." }],
		showErrors: true,
		testPrefix: "form-error-summary",
	},
});

// Mount a field's help text.
const mountFormHelp = createMount(FormHelp, { slots: { default: "Help text" } });

// Mount a label linked to its input.
const mountFormLabel = createMount(FormLabel, {
	props: { id: "id-abc" },
	slots: { default: "Your name" },
});

// Mount a layout with placeholder form content.
const mountFormLayout = createMount(FormLayout, { slots: { default: "Form placeholder" } });
// Mount an input's currency prefix.
const mountFormPrefix = createMount(FormPrefix, { slots: { default: "£" } });

// Mount submit feedback with a general error.
const mountFormSubmitFeedback = createMount(FormSubmitFeedback, {
	props: {
		errors: ["The form could not be saved."],
		showErrors: true,
		testPrefix: "form-submit-feedback",
	},
});

// Mount an input's domain suffix.
const mountFormSuffix = createMount(FormSuffix, { slots: { default: ".com" } });
// Mount supplementary content linked to an input.
const mountFormSupplementary = createMount(FormSupplementary, { props: { inputId: "id-abc" } });

test.describe("form fragments", () => {
	test.describe("field-wrapper", () => {
		test("a component is rendered", async ({ mount, page }) => {
			await mountFieldWrapper(mount);

			await expect(page.getByTestId("field-wrapper")).toBeVisible();
		});
	});

	test.describe("form-actions", () => {
		test("renders a form actions wrapper", async ({ mount, page }) => {
			await mountFormActions(mount);

			await expect(page.getByTestId("form-actions")).toBeVisible();
		});
	});

	test.describe("form-error", () => {
		test("renders an error", async ({ mount, page }) => {
			await mountFormError(mount);

			await expect(page.getByTestId("form-error")).toBeVisible();
		});
	});

	test.describe("form-error-summary", () => {
		test("renders validation errors", async ({ mount, page }) => {
			await mountFormErrorSummary(mount);

			await expect(page.getByTestId("form-error-summary-error-summary")).toBeVisible();
		});
	});

	test.describe("form-help", () => {
		test("renders help", async ({ mount, page }) => {
			await mountFormHelp(mount);

			await expect(page.getByTestId("form-help")).toBeVisible();
		});
	});

	test.describe("form-label", () => {
		test("a label is rendered with a for attribute", async ({ mount, page }) => {
			await mountFormLabel(mount);

			await expect(page.getByTestId("form-label")).toBeVisible();
			await expect(page.getByTestId("form-label")).toHaveAttribute("for", "id-abc");
		});
	});

	test.describe("form-layout", () => {
		test("renders a form layout", async ({ mount, page }) => {
			await mountFormLayout(mount);

			await expect(page.getByTestId("form-layout")).toBeVisible();
		});
	});

	test.describe("form-prefix", () => {
		test("a component is rendered", async ({ mount, page }) => {
			await mountFormPrefix(mount);

			await expect(page.getByTestId("form-prefix")).toBeVisible();
		});
	});

	test.describe("form-submit-feedback", () => {
		test("renders general submit feedback", async ({ mount, page }) => {
			await mountFormSubmitFeedback(mount);

			await expect(page.getByTestId("form-submit-feedback-general-errors")).toBeVisible();
		});
	});

	test.describe("form-suffix", () => {
		test("a component is rendered", async ({ mount, page }) => {
			await mountFormSuffix(mount);

			await expect(page.getByTestId("form-suffix")).toBeVisible();
		});
	});

	test.describe("form-supplementary", () => {
		test("renders nothing without supplementary content", async ({ mount, page }) => {
			await mountFormSupplementary(mount);

			await expect(page.getByTestId("form-help")).not.toBeAttached();
		});
	});
});
