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

		test("uses a caller's text size instead of the default", () => {
			const wrapper = mount({ attrs: { class: "text-base" } });
			const classes = wrapper.find('[data-test="pill-badge"]').classes();

			expect(classes).toContain("text-base");
			expect(classes).not.toContain("text-xs");
		});
	});
});
