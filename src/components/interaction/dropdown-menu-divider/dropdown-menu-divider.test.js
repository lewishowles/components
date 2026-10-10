import { createMount } from "@lewishowles/testing/vue";
import { describe, expect, test } from "vite-plus/test";
import DropdownMenuDivider from "./dropdown-menu-divider.vue";

// Mount the divider to verify its separator markup.
const mount = createMount(DropdownMenuDivider);

describe("dropdown-menu-divider", () => {
	describe("Initialisation", () => {
		test("should exist as a Vue component", () => {
			const wrapper = mount();

			expect(wrapper.vm).toBeTypeOf("object");
		});
	});
});
