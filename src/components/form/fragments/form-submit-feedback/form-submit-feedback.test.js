import { createMount } from "@lewishowles/testing/vue";
import { defineComponent, h } from "vue";
import { describe, expect, test, vi } from "vite-plus/test";

import FormSubmitFeedback from "./form-submit-feedback.vue";

// The alert focus handler exposed to the feedback component.
const focusAlert = vi.fn();

// A stub that records requests to focus the general error alert.
const AlertMessageStub = defineComponent({
	name: "AlertMessage",
	/**
	 * Expose the focus handler to the feedback component.
	 *
	 * @param  {object}  _
	 *     Unused stub props.
	 * @param  {object}  options
	 *     The component setup options.
	 * @param  {function}  options.expose
	 *     The component method used to expose the focus handler.
	 *
	 * @returns  {function}
	 *     A minimal render function for the alert stub.
	 */
	setup(_, { expose }) {
		expose({ focus: focusAlert });

		return () => h("div");
	},
});

// Mount feedback with a focusable alert stub and a submit error.
const mount = createMount(FormSubmitFeedback, {
	global: { stubs: { "alert-message": AlertMessageStub } },
	props: {
		errors: ["The form is invalid"],
		showErrors: true,
		testPrefix: "form-submit-feedback",
	},
});

describe("form-submit-feedback", () => {
	describe("Initialisation", () => {
		test("should exist as a Vue component", () => {
			const wrapper = mount();

			expect(wrapper.vm).toBeTypeOf("object");
		});
	});

	describe("Methods", () => {
		test("focuses the general error alert", () => {
			const wrapper = mount();

			wrapper.vm.focus();

			expect(focusAlert).toHaveBeenCalledOnce();
		});
	});
});
