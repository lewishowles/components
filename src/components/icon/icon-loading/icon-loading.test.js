import { createMount } from "@lewishowles/testing/vue";
import { describe, expect, test } from "vite-plus/test";
import IconLoading from "./icon-loading.vue";

// Mount the icon with shared test defaults.
const mount = createMount(IconLoading);

describe("icon-loading", () => {
	describe("Initialisation", () => {
		test("should exist as a Vue component", () => {
			const wrapper = mount();

			expect(wrapper.vm).toBeTypeOf("object");
		});
	});
});
