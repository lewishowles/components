import { createMount } from "@lewishowles/testing/vue";
import { describe, expect, test } from "vite-plus/test";
import DropdownMenuButton from "./dropdown-menu-button.vue";

// Mount a selectable menu button with its default properties.
const mount = createMount(DropdownMenuButton);

describe("dropdown-menu-button", () => {
	describe("Initialisation", () => {
		test("should exist as a Vue component", () => {
			const wrapper = mount();

			expect(wrapper.vm).toBeTypeOf("object");
		});
	});
});
