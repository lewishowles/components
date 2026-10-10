import { createMount } from "@lewishowles/testing/vue";
import { describe, expect, test } from "vite-plus/test";
import IconClipboard from "./icon-clipboard.vue";

// Mount the icon with shared test defaults.
const mount = createMount(IconClipboard);

describe("icon-clipboard", () => {
	describe("Initialisation", () => {
		test("should exist as a Vue component", () => {
			const wrapper = mount();

			expect(wrapper.vm).toBeTypeOf("object");
		});
	});
});
