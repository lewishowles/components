import { createMount } from "@lewishowles/testing/vue";
import { describe, expect, test } from "vite-plus/test";
import LoadingSpinner from "./loading-spinner.vue";

// The component mount with shared test defaults.
const mount = createMount(LoadingSpinner);

describe("loading-spinner", () => {
	describe("Initialisation", () => {
		test("Exists as a Vue component", () => {
			const wrapper = mount();

			expect(wrapper.vm).toBeTypeOf("object");
		});
	});
});
