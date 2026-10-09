import { createMount } from "@lewishowles/testing/vue";
import { describe, expect, test } from "vite-plus/test";
import NotificationRead from "./notification-read.vue";

// Mount the read notification with shallow child stubs.
const mount = createMount(NotificationRead);

describe("notification-read", () => {
	describe("Initialisation", () => {
		test("should exist as a Vue component", () => {
			const wrapper = mount();

			expect(wrapper.vm).toBeTypeOf("object");
		});
	});
});
