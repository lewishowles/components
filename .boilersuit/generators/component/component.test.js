import { createMount } from "@lewishowles/testing/vue";
import { describe, expect, test } from "vite-plus/test";
import {{ NAME | pascal }} from "./{{ NAME | kebab }}.vue";

// Mount the component with shared test defaults.
const mount = createMount({{ NAME | pascal }});

describe("{{ NAME | kebab }}", () => {
	describe("Initialisation", () => {
		test("should exist as a Vue component", () => {
			const wrapper = mount();

			expect(wrapper.vm).toBeTypeOf("object");
		});
	});
});
