import { createMount } from "@lewishowles/testing/vue";
import { describe, expect, test } from "vite-plus/test";
import IconChevronRight from "./icon-chevron-right.vue";

// Mount the icon with shared test defaults.
const mount = createMount(IconChevronRight);

describe("icon-chevron-right", () => {
	describe("Initialisation", () => {
		test("should exist as a Vue component", () => {
			const wrapper = mount();

			expect(wrapper.vm).toBeTypeOf("object");
		});
	});
});
