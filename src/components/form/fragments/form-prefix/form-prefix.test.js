import { createMount } from "@lewishowles/testing/vue";
import { describe, expect, test } from "vite-plus/test";
import FormPrefix from "./form-prefix.vue";

// Mount the input prefix with shallow child stubs.
const mount = createMount(FormPrefix);

describe("form-prefix", () => {
	describe("Initialisation", () => {
		test("should exist as a Vue component", () => {
			const wrapper = mount();

			expect(wrapper.vm).toBeTypeOf("object");
		});
	});
});
