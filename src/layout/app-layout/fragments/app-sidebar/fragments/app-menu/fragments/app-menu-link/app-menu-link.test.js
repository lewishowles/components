import { createMount } from "@lewishowles/testing/vue";
import { describe, expect, test, vi } from "vite-plus/test";
import { useRoute } from "vue-router";
import AppMenuLink from "./app-menu-link.vue";

vi.mock("vue-router");

// Mount a menu link with the shared test defaults.
const mount = createMount(AppMenuLink);

describe("app-menu-link", () => {
	useRoute.mockReturnValue({
		path: "",
	});

	describe("Initialisation", () => {
		test("should exist as a Vue component", () => {
			const wrapper = mount();

			expect(wrapper.vm).toBeTypeOf("object");
		});
	});
});
