import { createMount } from "@lewishowles/testing/vue";
import { describe, expect, test } from "vite-plus/test";
import IconPencil from "./icon-pencil.vue";

// Mount the icon with shared test defaults.
const mount = createMount(IconPencil);

describe("icon-pencil", () => {
	describe("Initialisation", () => {
		test("should exist as a Vue component", () => {
			const wrapper = mount();

			expect(wrapper.vm).toBeTypeOf("object");
		});
	});
});
