import { createMount } from "@lewishowles/testing/vue";
import { describe, expect, test } from "vite-plus/test";

import ContentCardFooter from "./content-card-footer.vue";

// The component mount with shared test defaults.
const mount = createMount(ContentCardFooter, { slots: { default: "Footer content" } });

describe("content-card-footer", () => {
	describe("Initialisation", () => {
		test("Exists as a Vue component", () => {
			const wrapper = mount();

			expect(wrapper.vm).toBeTypeOf("object");
		});
	});
});
