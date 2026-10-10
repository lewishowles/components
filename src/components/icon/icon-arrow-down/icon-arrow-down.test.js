import { createMount } from "@lewishowles/testing/vue";
import { describe, expect, test } from "vite-plus/test";
import IconArrowDown from "./icon-arrow-down.vue";

// Mount the icon with shared test defaults.
const mount = createMount(IconArrowDown);

describe("icon-arrow-down", () => {
	describe("Initialisation", () => {
		test("should exist as a Vue component", () => {
			const wrapper = mount();

			expect(wrapper.vm).toBeTypeOf("object");
		});
	});
});
