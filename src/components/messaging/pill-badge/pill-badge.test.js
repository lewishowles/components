import { createMount } from "@lewishowles/testing/vue";
import { describe, expect, test } from "vite-plus/test";
import PillBadge from "./pill-badge.vue";

// Mount the badge with shallow child stubs.
const mount = createMount(PillBadge);

describe("pill-badge", () => {
	describe("Initialisation", () => {
		test("should exist as a Vue component", () => {
			const wrapper = mount();

			expect(wrapper.vm).toBeTypeOf("object");
		});
	});
});
