import { createMount } from "@lewishowles/testing/vue";
import { describe, expect, test } from "vite-plus/test";
import NotificationWarning from "./notification-warning.vue";

// Mount the warning notification with shallow child stubs.
const mount = createMount(NotificationWarning);

describe("notification-warning", () => {
	describe("Initialisation", () => {
		test("should exist as a Vue component", () => {
			const wrapper = mount();

			expect(wrapper.vm).toBeTypeOf("object");
		});
	});
});
