import { createMount } from "@lewishowles/testing/vue";
import { describe, expect, test } from "vite-plus/test";
import NotificationInfo from "./notification-info.vue";

// Mount the info notification with shallow child stubs.
const mount = createMount(NotificationInfo);

describe("notification-info", () => {
	describe("Initialisation", () => {
		test("should exist as a Vue component", () => {
			const wrapper = mount();

			expect(wrapper.vm).toBeTypeOf("object");
		});
	});
});
