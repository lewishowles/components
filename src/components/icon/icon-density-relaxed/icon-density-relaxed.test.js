import { createMount } from "@lewishowles/testing/vue";
import { describe, expect, test } from "vite-plus/test";
import IconDensityRelaxed from "./icon-density-relaxed.vue";

// Mount the icon with shared test defaults.
const mount = createMount(IconDensityRelaxed);

describe("icon-density-relaxed", () => {
	describe("Initialisation", () => {
		test("should exist as a Vue component", () => {
			const wrapper = mount();

			expect(wrapper.vm).toBeTypeOf("object");
		});
	});
});
