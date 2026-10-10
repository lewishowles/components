import { createMount } from "@lewishowles/testing/vue";
import { describe, expect, test } from "vite-plus/test";
import IconArrowLast from "./icon-arrow-last.vue";

// Mount the icon with shared test defaults.
const mount = createMount(IconArrowLast);

describe("icon-arrow-last", () => {
	describe("Initialisation", () => {
		test("Exists as a Vue component", () => {
			const wrapper = mount();

			expect(wrapper.vm).toBeTypeOf("object");
		});
	});
});
