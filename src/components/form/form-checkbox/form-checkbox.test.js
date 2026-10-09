import { createMount } from "@lewishowles/testing/vue";
import { describe, expect, test } from "vite-plus/test";
import { nextTick } from "vue";

import FormCheckbox from "./form-checkbox.vue";

// Mount the checkbox with child components stubbed.
const mount = createMount(FormCheckbox);

describe("form-checkbox", () => {
	describe("Initialisation", () => {
		test("A Vue component should exist", () => {
			const wrapper = mount();

			expect(wrapper.vm).toBeTypeOf("object");
		});
	});

	describe("Indeterminate state", () => {
		test("Sets the indeterminate DOM property when prop is true", async () => {
			const wrapper = mount({ props: { indeterminate: true } });

			await nextTick();

			const input = wrapper.find('input[type="checkbox"]').element;

			expect(input.indeterminate).toBe(true);
		});

		test("Unsets the indeterminate DOM property when prop is false", async () => {
			const wrapper = mount({ props: { indeterminate: false } });

			await nextTick();

			const input = wrapper.find('input[type="checkbox"]').element;

			expect(input.indeterminate).toBe(false);
		});
	});

	describe("Props", () => {
		describe("showOptionalIndicator", () => {
			test("is false by default", () => {
				const wrapper = mount();

				expect(wrapper.props("showOptionalIndicator")).toBe(false);
			});
		});

		describe("required", () => {
			test("sets the required attribute on the input when required", () => {
				const wrapper = mount({ props: { required: true } });

				expect(wrapper.find("input").attributes("required")).toBeDefined();
			});

			test("does not set the required attribute on the input by default", () => {
				const wrapper = mount();

				expect(wrapper.find("input").attributes("required")).toBeUndefined();
			});
		});

		describe("variant", () => {
			test("marks a selected card with stable state attributes", () => {
				const wrapper = mount({ props: { modelValue: true, variant: "card" } });

				const card = wrapper.get('[data-test="form-checkbox-card"]');

				expect(card.attributes("data-variant")).toBe("card");
				expect(card.attributes("data-state")).toBe("selected");
				expect(card.attributes("data-position")).toBe("only");
			});
		});
	});
});
