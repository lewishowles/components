import { createMount } from "@lewishowles/testing/vue";
import { describe, expect, test } from "vite-plus/test";
import IconChevronLeft from "./icon-chevron-left.vue";

// Mount the icon with shared test defaults.
const mount = createMount(IconChevronLeft);

describe("icon-chevron-left", () => {
	describe("Initialisation", () => {
		test("should exist as a Vue component", () => {
			const wrapper = mount();

			expect(wrapper.vm).toBeTypeOf("object");
		});
	});
});
