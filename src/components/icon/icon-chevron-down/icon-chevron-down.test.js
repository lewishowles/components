import { createMount } from "@lewishowles/testing/vue";
import { describe, expect, test } from "vite-plus/test";
import IconChevronDown from "./icon-chevron-down.vue";

// Mount the icon with shared test defaults.
const mount = createMount(IconChevronDown);

describe("icon-chevron-down", () => {
	describe("Initialisation", () => {
		test("should exist as a Vue component", () => {
			const wrapper = mount();

			expect(wrapper.vm).toBeTypeOf("object");
		});
	});
});
