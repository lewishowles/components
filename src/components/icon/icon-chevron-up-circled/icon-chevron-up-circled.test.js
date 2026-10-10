import { createMount } from "@lewishowles/testing/vue";
import { describe, expect, test } from "vite-plus/test";
import IconChevronUpCircled from "./icon-chevron-up-circled.vue";

// Mount the icon with shared test defaults.
const mount = createMount(IconChevronUpCircled);

describe("icon-chevron-up-circled", () => {
	describe("Initialisation", () => {
		test("should exist as a Vue component", () => {
			const wrapper = mount();

			expect(wrapper.vm).toBeTypeOf("object");
		});
	});
});
