import { createMount } from "@lewishowles/testing/vue";
import { describe, expect, test } from "vite-plus/test";
import IconLaptop from "./icon-laptop.vue";

// Mount the icon with shared test defaults.
const mount = createMount(IconLaptop);

describe("icon-laptop", () => {
	describe("Initialisation", () => {
		test("should exist as a Vue component", () => {
			const wrapper = mount();

			expect(wrapper.vm).toBeTypeOf("object");
		});
	});
});
