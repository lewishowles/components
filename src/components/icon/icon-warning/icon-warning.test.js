import { createMount } from "@lewishowles/testing/vue";
import { describe, expect, test } from "vite-plus/test";
import IconWarning from "./icon-warning.vue";

// Mount the icon with shared test defaults.
const mount = createMount(IconWarning);

describe("icon-warning", () => {
	describe("Initialisation", () => {
		test("should exist as a Vue component", () => {
			const wrapper = mount();

			expect(wrapper.vm).toBeTypeOf("object");
		});
	});
});
