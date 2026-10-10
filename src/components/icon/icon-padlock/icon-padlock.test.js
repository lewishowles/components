import { createMount } from "@lewishowles/testing/vue";
import { describe, expect, test } from "vite-plus/test";
import IconPadlock from "./icon-padlock.vue";

// Mount the icon with shared test defaults.
const mount = createMount(IconPadlock);

describe("icon-padlock", () => {
	describe("Initialisation", () => {
		test("should exist as a Vue component", () => {
			const wrapper = mount();

			expect(wrapper.vm).toBeTypeOf("object");
		});
	});
});
