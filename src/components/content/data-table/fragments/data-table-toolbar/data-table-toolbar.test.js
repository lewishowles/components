import { createMount } from "@lewishowles/testing/vue";
import { describe, expect, test } from "vite-plus/test";
import { ref } from "vue";
import DataTableToolbar from "./data-table-toolbar.vue";

// Mount a toolbar whose table can store settings under a stable name.
const mountWithName = createMount(DataTableToolbar, {
	global: { provide: { "data-table": { haveTableName: ref(true) } } },
});

// Mount a toolbar whose table cannot store named settings.
const mountWithoutName = createMount(DataTableToolbar, {
	global: { provide: { "data-table": { haveTableName: ref(false) } } },
});

describe("data-table-toolbar", () => {
	describe("Initialisation", () => {
		test("should exist as a Vue component", () => {
			const wrapper = mountWithName();

			expect(wrapper.vm).toBeTypeOf("object");
		});

		test("should expose a triggerSearchFocus method", () => {
			const wrapper = mountWithName();

			expect(wrapper.vm.triggerSearchFocus).toBeTypeOf("function");
		});
	});

	describe("Computed", () => {
		describe("showUserConfiguration", () => {
			test("should be true when a table name is present", () => {
				expect(mountWithName().vm.showUserConfiguration).toBe(true);
			});

			test("should be false when no table name is present", () => {
				expect(mountWithoutName().vm.showUserConfiguration).toBe(false);
			});
		});
	});

	describe("Render", () => {
		test("renders the post-search slot when search and configuration are absent", () => {
			const wrapper = mountWithoutName({
				props: { enableSearch: false },
				slots: { "post-search": "Post-search controls" },
			});

			expect(wrapper.get('[data-test="data-table-toolbar"]').text()).toContain(
				"Post-search controls",
			);
		});

		test("renders the pre-configuration slot when search and configuration are absent", () => {
			const wrapper = mountWithoutName({
				props: { enableSearch: false },
				slots: { "pre-configuration": "Pre-configuration controls" },
			});

			expect(wrapper.get('[data-test="data-table-toolbar"]').text()).toContain(
				"Pre-configuration controls",
			);
		});

		test("should hide the search input when search is disabled", () => {
			const wrapper = mountWithName({ enableSearch: false });

			expect(wrapper.find("[data-test=data-table-search]").exists()).toBe(false);
		});
	});
});
