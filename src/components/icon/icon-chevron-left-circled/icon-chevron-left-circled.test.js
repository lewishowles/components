import { createMount } from "@lewishowles/testing/vue";
import { describe, expect, test } from "vite-plus/test";
import IconChevronLeftCircled from "./icon-chevron-left-circled.vue";

// Mount the icon with shared test defaults.
const mount = createMount(IconChevronLeftCircled);

describe("icon-chevron-left-circled", () => {
	describe("Initialisation", () => {
		test("should exist as a Vue component", () => {
			const wrapper = mount();

			expect(wrapper.vm).toBeTypeOf("object");
		});
	});
});
