import { createMount } from "@lewishowles/testing/vue";
import { describe, expect, test } from "vite-plus/test";
import IconDashboard from "./icon-dashboard.vue";

// Mount the icon with shared test defaults.
const mount = createMount(IconDashboard);

describe("icon-dashboard", () => {
	describe("Initialisation", () => {
		test("Exists as a Vue component", () => {
			const wrapper = mount();

			expect(wrapper.vm).toBeTypeOf("object");
		});
	});
});
