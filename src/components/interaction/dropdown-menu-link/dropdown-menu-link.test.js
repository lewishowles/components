import { createMount } from "@lewishowles/testing/vue";
import { describe, expect, test } from "vite-plus/test";
import DropdownMenuLink from "./dropdown-menu-link.vue";

// Give the menu link a destination for rendering tests.
const defaultProps = { href: "#" };
// Mount the link with its default destination.
const mount = createMount(DropdownMenuLink, { props: defaultProps });

describe("dropdown-menu-link", () => {
	describe("Initialisation", () => {
		test("should exist as a Vue component", () => {
			const wrapper = mount();

			expect(wrapper.vm).toBeTypeOf("object");
		});
	});
});
