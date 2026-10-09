import { createMount } from "@lewishowles/testing/vue";
import { describe, expect, test } from "vite-plus/test";
import NotificationPinned from "./notification-pinned.vue";

// Mount the pinned notification with shallow child stubs.
const mount = createMount(NotificationPinned);

describe("notification-pinned", () => {
	describe("Initialisation", () => {
		test("should exist as a Vue component", () => {
			const wrapper = mount();

			expect(wrapper.vm).toBeTypeOf("object");
		});
	});
});
