import { createMount } from "@lewishowles/testing/vue";
import { describe, expect, test } from "vite-plus/test";
import ConditionalWrapper from "./conditional-wrapper.vue";

// Mount the wrapper with the shared component test defaults.
const mount = createMount(ConditionalWrapper);

describe("conditional-wrapper", () => {
	describe("Initialisation", () => {
		test("should exist as a Vue component", () => {
			const wrapper = mount();

			expect(wrapper.vm).toBeTypeOf("object");
		});
	});
});
