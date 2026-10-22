import { createMount } from "@lewishowles/testing/vue";
import { describe, expect, test } from "vite-plus/test";
import IconArrowUpDown from "./icon-arrow-up-down.vue";

// Mount the icon with shared test defaults.
const mount = createMount(IconArrowUpDown);

describe("icon-arrow-up-down", () => {
	describe("Initialisation", () => {
		test("should exist as a Vue component", () => {
			const wrapper = mount();

			expect(wrapper.vm).toBeTypeOf("object");
		});
	});
});
