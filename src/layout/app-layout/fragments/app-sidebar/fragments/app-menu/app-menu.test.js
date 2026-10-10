import { createMount } from "@lewishowles/testing/vue";
import { describe, expect, test, vi } from "vite-plus/test";
import { useRoute } from "vue-router";
import AppMenu from "./app-menu.vue";

vi.mock("vue-router");

// Mount the menu with its shared test defaults.
const mount = createMount(AppMenu);

describe("app-menu", () => {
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
