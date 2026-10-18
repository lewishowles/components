import { createMount } from "@lewishowles/testing/vue";
import { describe, expect, test } from "vite-plus/test";
import { ref } from "vue";
import DataTableCardControls from "@/components/content/data-table/fragments/data-table-card-controls/data-table-card-controls.vue";
import DataTableToolbar from "./data-table-toolbar.vue";

// Mount a toolbar whose table can store settings under a stable name.
const mountWithName = createMount(DataTableToolbar, {
	global: { provide: { "data-table": { haveTableName: ref(true) } } },
});

// Mount a toolbar whose table cannot store named settings.
const mountWithoutName = createMount(DataTableToolbar, {
	global: { provide: { "data-table": { haveTableName: ref(false) } } },
});

// Mount a toolbar with a sortable column and selectable rows.
const mountWithCardControls = createMount(DataTableToolbar, {
	global: {
		provide: {
			"data-table": {
				enableSelection: ref(true),
				enableSort: ref(true),
				haveTableName: ref(false),
				narrowLayout: ref("cards"),
				visibleColumnDefinitions: ref({ title: { label: "Title", sortable: true } }),
			},
		},
	},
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

		test("shows card controls when rows are present and the toolbar has no other content", () => {
			const wrapper = mountWithCardControls({ props: { enableSearch: false, haveData: true } });

			expect(wrapper.find('[data-test="data-table-toolbar"]').exists()).toBe(true);
			expect(wrapper.findComponent(DataTableCardControls).exists()).toBe(true);
			expect(wrapper.get('[data-test="data-table-toolbar"]').classes()).toContain(
				"@xl/data-table:hidden",
			);
		});

		test("keeps the toolbar visible at wide widths when search is enabled", () => {
			// The toolbar has both standard controls and narrow card controls.
			const wrapper = mountWithCardControls({ props: { enableSearch: true, haveData: true } });

			expect(wrapper.findComponent(DataTableCardControls).exists()).toBe(true);
			expect(wrapper.get('[data-test="data-table-toolbar"]').classes()).not.toContain(
				"@xl/data-table:hidden",
			);
		});

		test("omits the toolbar when sorting and selection are disabled", () => {
			// Mount the toolbar without any available card control.
			const wrapper = createMount(DataTableToolbar, {
				global: {
					provide: {
						"data-table": {
							enableSelection: ref(false),
							enableSort: ref(false),
							narrowLayout: ref("cards"),
							visibleColumnDefinitions: ref({ title: { label: "Title", sortable: true } }),
						},
					},
				},
			})({ props: { enableSearch: false, haveData: true } });

			expect(wrapper.findComponent(DataTableCardControls).exists()).toBe(false);
			expect(wrapper.find('[data-test="data-table-toolbar"]').exists()).toBe(false);
		});

		test("omits card controls when no visible column is sortable", () => {
			// Mount the toolbar without a sortable column or selection.
			const wrapper = createMount(DataTableToolbar, {
				global: {
					provide: {
						"data-table": {
							enableSelection: ref(false),
							enableSort: ref(true),
							narrowLayout: ref("cards"),
							visibleColumnDefinitions: ref({ year: { label: "Release year", sortable: false } }),
						},
					},
				},
			})({ props: { enableSearch: false, haveData: true } });

			expect(wrapper.findComponent(DataTableCardControls).exists()).toBe(false);
			expect(wrapper.find('[data-test="data-table-toolbar"]').exists()).toBe(false);
		});

		test("hides the toolbar when card controls have no rows", () => {
			const wrapper = mountWithCardControls({ props: { enableSearch: false, haveData: false } });

			expect(wrapper.find('[data-test="data-table-toolbar"]').exists()).toBe(false);
		});
	});
});
