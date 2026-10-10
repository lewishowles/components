import { createMount } from "@lewishowles/testing/vue";
import { describe, expect, test } from "vite-plus/test";
import BaseIcon from "./base-icon.vue";

// Mount the icon with shared test defaults.
const mount = createMount(BaseIcon);

describe("base-icon", () => {
	describe("Initialisation", () => {
		test("should exist as a Vue component", () => {
			const wrapper = mount();

			expect(wrapper.vm).toBeTypeOf("object");
		});
	});
});
