import { createMount } from "@lewishowles/testing/vue";
import { describe, expect, test } from "vite-plus/test";
import IconChevronUp from "./icon-chevron-up.vue";

// Mount the icon with shared test defaults.
const mount = createMount(IconChevronUp);

describe("icon-chevron-up", () => {
	describe("Initialisation", () => {
		test("should exist as a Vue component", () => {
			const wrapper = mount();

			expect(wrapper.vm).toBeTypeOf("object");
		});
	});
});
