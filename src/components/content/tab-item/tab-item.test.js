import { createMount } from "@lewishowles/testing/vue";
import { describe, expect, test, vi } from "vite-plus/test";
import { ref } from "vue";
import TabItem from "./tab-item.vue";

// Records each tab registration with its parent group.
const registerTabMock = vi.fn();
// The parent group supplies the selected tab and registration callback.
const provide = { "tab-group": { registerTab: registerTabMock, activeTabId: ref("id-123") } };
// Mounts a tab inside the simulated group.
const mount = createMount(TabItem, { global: { provide } });

describe("tab-item", () => {
	describe("Initialisation", () => {
		test("should exist as a Vue component", () => {
			const wrapper = mount();

			expect(wrapper.vm).toBeTypeOf("object");
		});

		test("should register itself", () => {
			mount();

			expect(registerTabMock).toHaveBeenCalled();
		});

		test("should allow an ID to be provided", () => {
			const wrapper = mount({ id: "tab-playground" });
			const vm = wrapper.vm;

			expect(vm.id).toBe("tab-playground");
		});
	});
});
