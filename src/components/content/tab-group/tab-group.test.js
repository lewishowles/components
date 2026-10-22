import { createDeepMount, createMount } from "@lewishowles/testing/vue";
import { nextTick } from "vue";
import { afterEach, describe, expect, test, vi } from "vite-plus/test";
import UiButton from "@/components/interaction/ui-button/ui-button.vue";
import TabItem from "@/components/content/tab-item/tab-item.vue";
import TabGroup from "./tab-group.vue";

// Mounts the tab group with a label, so tests that are not about labelling
// do not trigger the missing-label warning.
const mount = createMount(TabGroup, { slots: { label: "Example tabs" } });

// Mounts the tab group with two real tab items, so tests can check the
// rendered tabs and the panels they control.
const deepMount = createDeepMount(TabGroup, {
	global: { components: { TabItem, UiButton } },
	slots: {
		label: "Example tabs",
		default: `
			<tab-item id="first-tab"><template #label>First tab</template>First panel</tab-item>
			<tab-item id="second-tab"><template #label>Second tab</template>Second panel</tab-item>
		`,
	},
});

afterEach(() => {
	vi.restoreAllMocks();
});

describe("tab-group", () => {
	const basicTab = { tabId: "id-123" };
	const secondaryTab = { tabId: "id-456" };

	describe("Initialisation", () => {
		test("should exist as a Vue component", () => {
			const wrapper = mount();

			expect(wrapper.vm).toBeTypeOf("object");
		});
	});

	describe("Accessibility", () => {
		test("names the tab list from the label slot", () => {
			const warning = vi.spyOn(console, "warn").mockImplementation(() => {});
			const wrapper = mount({ slots: { label: "Account settings tabs" } });
			const tablist = wrapper.find('[data-part="tab-list"]');
			const labelId = tablist.attributes("aria-labelledby");

			expect(labelId).toBeTruthy();
			expect(wrapper.find(`#${labelId}`).text()).toBe("Account settings tabs");
			expect(warning).not.toHaveBeenCalled();
		});

		test("warns when the label slot is missing", () => {
			const warning = vi.spyOn(console, "warn").mockImplementation(() => {});
			const wrapper = mount({ slots: { label: null } });

			expect(warning).toHaveBeenCalledWith(
				"[tab-group] No accessible label found. Provide a `label` slot.",
			);

			expect(wrapper.find('[data-part="tab-list"]').attributes("aria-labelledby")).toBeUndefined();
		});

		test("warns when the label slot is empty", () => {
			const warning = vi.spyOn(console, "warn").mockImplementation(() => {});

			mount({ slots: { label: "" } });

			expect(warning).toHaveBeenCalledWith(
				"[tab-group] No accessible label found. Provide a `label` slot.",
			);
		});
	});

	describe("Tabs", () => {
		test("renders button tabs directly inside the tablist and connects them to their panels", async () => {
			const wrapper = deepMount();

			await nextTick();

			const tablist = wrapper.find('[data-part="tab-list"]');
			const tabs = tablist.findAll('[data-test="tab-group-tab"]');

			expect(tablist.attributes("role")).toBe("tablist");
			expect(tabs).toHaveLength(2);
			expect([...tablist.element.children]).toEqual(tabs.map((tab) => tab.element));

			for (const tab of tabs) {
				expect(tab.element.tagName).toBe("BUTTON");
				expect(tab.attributes("type")).toBe("button");
				expect(tab.attributes("role")).toBe("tab");
				expect(tab.attributes("data-part")).toBe("tab");

				expect(wrapper.find(`#${tab.attributes("aria-controls")}`).attributes("role")).toBe(
					"tabpanel",
				);
			}
		});

		test("keeps only the selected tab in the tab order", async () => {
			const wrapper = deepMount();

			await nextTick();

			const tabs = wrapper.findAll('[data-test="tab-group-tab"]');

			expect(tabs.map((tab) => tab.attributes("tabindex"))).toEqual(["0", "-1"]);
			expect(tabs.map((tab) => tab.attributes("aria-selected"))).toEqual(["true", "false"]);

			await tabs[1].trigger("click");

			expect(tabs.map((tab) => tab.attributes("tabindex"))).toEqual(["-1", "0"]);
			expect(tabs.map((tab) => tab.attributes("aria-selected"))).toEqual(["false", "true"]);
		});

		test("moves focus with arrow keys without selecting another tab in manual mode", async () => {
			const wrapper = deepMount({ props: { activation: "manual" }, attachTo: document.body });

			try {
				await nextTick();

				const tabs = wrapper.findAll('[data-test="tab-group-tab"]');

				tabs[0].element.focus();

				await nextTick();

				tabs[0].element.dispatchEvent(
					new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }),
				);

				await nextTick();

				expect(document.activeElement).toBe(tabs[1].element);
				expect(tabs.map((tab) => tab.attributes("aria-selected"))).toEqual(["true", "false"]);
			} finally {
				wrapper.unmount();
			}
		});
	});

	describe("Computed", () => {
		describe("tabs", () => {
			test("should include active tab data", () => {
				const wrapper = mount();
				const vm = wrapper.vm;

				vm.tabData = [basicTab, secondaryTab];

				vm.activeTabId = secondaryTab.tabId;

				expect(vm.tabs).toEqual([
					{
						...basicTab,
						active: false,
					},
					{
						...secondaryTab,
						active: true,
					},
				]);
			});
		});

		describe("tabIds", () => {
			test("should extract tab IDs", () => {
				const wrapper = mount();
				const vm = wrapper.vm;

				vm.tabData = [basicTab, secondaryTab];

				expect(vm.tabIds).toEqual([basicTab.tabId, secondaryTab.tabId]);
			});

			test("should ignore invalid tab IDs", () => {
				const wrapper = mount();
				const vm = wrapper.vm;

				vm.tabData = [basicTab, { name: "imaginary tab" }, secondaryTab];

				expect(vm.tabIds).toEqual([basicTab.tabId, secondaryTab.tabId]);
			});
		});

		describe("activeTabIndex", () => {
			test("should reflect the currently active tab", () => {
				const wrapper = mount();
				const vm = wrapper.vm;

				vm.tabData = [basicTab, secondaryTab];
				vm.activeTabId = secondaryTab.tabId;

				expect(vm.activeTabIndex).toBe(1);
			});

			test("should default when the active tab is invalid", () => {
				const wrapper = mount();
				const vm = wrapper.vm;

				vm.tabData = [basicTab, secondaryTab];
				vm.activeTabId = "invalid-id";

				expect(vm.activeTabIndex).toBe(0);
			});
		});
	});

	describe("Methods", () => {
		describe("registerTab", () => {
			test("should register a new tab", () => {
				const wrapper = mount();
				const vm = wrapper.vm;

				vm.registerTab(basicTab);

				expect(vm.tabData).toEqual([basicTab]);
			});

			test("should ensure a tab is marked as active", () => {
				const wrapper = mount();
				const vm = wrapper.vm;

				vm.registerTab(basicTab);

				expect(vm.activeTabId).toBe(basicTab.tabId);
			});

			test("should recognise initiallyActive", () => {
				const wrapper = mount();
				const vm = wrapper.vm;

				vm.registerTab(basicTab);
				vm.registerTab({ ...secondaryTab, initiallyActive: true });

				expect(vm.activeTabId).toBe(secondaryTab.tabId);
			});
		});

		describe("ensureActiveTab", () => {
			test("should mark the first tab as active", () => {
				const wrapper = mount();
				const vm = wrapper.vm;

				vm.tabData = [basicTab];

				vm.ensureActiveTab();

				expect(vm.activeTabId).toBe(basicTab.tabId);
			});

			test("should not override an existing active tab", () => {
				const wrapper = mount();
				const vm = wrapper.vm;

				vm.tabData = [basicTab, secondaryTab];

				vm.activeTabId = "id-456";

				vm.ensureActiveTab();

				expect(vm.activeTabId).toBe("id-456");
			});

			test("should override a tab ID that does not exist in the current tabs", () => {
				const wrapper = mount();
				const vm = wrapper.vm;

				vm.activeTabId = "sample-id";
				vm.tabData = [basicTab, secondaryTab];

				vm.ensureActiveTab();

				expect(vm.activeTabId).toBe("id-123");
			});
		});

		describe("setActiveTabByIndex", () => {
			test("should allow an active tab to be set", () => {
				const wrapper = mount();
				const vm = wrapper.vm;

				vm.tabData = [basicTab, secondaryTab];

				vm.setActiveTabByIndex(1);

				expect(vm.activeTabId).toBe(secondaryTab.tabId);
			});

			test("should clamp an invalid index", () => {
				const wrapper = mount();
				const vm = wrapper.vm;

				vm.tabData = [basicTab, secondaryTab];

				vm.setActiveTabByIndex(-1);

				expect(vm.activeTabId).toBe(basicTab.tabId);

				vm.setActiveTabByIndex(10);

				expect(vm.activeTabId).toBe(secondaryTab.tabId);
			});
		});

		describe("setActiveTabById", () => {
			test("should allow an active tab to be set", () => {
				const wrapper = mount();
				const vm = wrapper.vm;

				vm.tabData = [basicTab, secondaryTab];

				vm.setActiveTabById(basicTab.tabId);

				expect(vm.activeTabId).toBe(basicTab.tabId);
			});

			test("should ignore an invalid tab ID", () => {
				const wrapper = mount();
				const vm = wrapper.vm;

				vm.tabData = [basicTab, secondaryTab];

				vm.setActiveTabById("invlaid-id");

				expect(vm.activeTabId).toBe(null);
			});
		});

		describe("selectPreviousTab", () => {
			test("should select the previous tab", () => {
				const wrapper = mount();
				const vm = wrapper.vm;

				vm.tabData = [basicTab, secondaryTab];

				vm.setActiveTabById(secondaryTab.tabId);

				vm.selectPreviousTab();

				expect(vm.activeTabId).toBe(basicTab.tabId);
			});

			test("should wrap when reaching the start of the list", () => {
				const wrapper = mount();
				const vm = wrapper.vm;

				vm.tabData = [basicTab, secondaryTab];

				vm.setActiveTabById(basicTab.tabId);

				vm.selectPreviousTab();

				expect(vm.activeTabId).toBe(secondaryTab.tabId);
			});
		});

		describe("selectNextTab", () => {
			test("should select the next tab", () => {
				const wrapper = mount();
				const vm = wrapper.vm;

				vm.tabData = [basicTab, secondaryTab];

				vm.setActiveTabById(basicTab.tabId);

				vm.selectNextTab();

				expect(vm.activeTabId).toBe(secondaryTab.tabId);
			});

			test("should wrap when reaching the end of the list", () => {
				const wrapper = mount();
				const vm = wrapper.vm;

				vm.tabData = [basicTab, secondaryTab];

				vm.setActiveTabById(secondaryTab.tabId);

				vm.selectNextTab();

				expect(vm.activeTabId).toBe(basicTab.tabId);
			});
		});

		describe("isValidTabId", () => {
			test("should recognise a valid tab ID", () => {
				const wrapper = mount();
				const vm = wrapper.vm;

				vm.tabData = [basicTab, secondaryTab];

				expect(vm.isValidTabId(basicTab.tabId)).toBe(true);
			});

			test("should reject an invalid tab ID", () => {
				const wrapper = mount();
				const vm = wrapper.vm;

				vm.tabData = [basicTab, secondaryTab];

				expect(vm.isValidTabId("invalid-id")).toBe(false);
			});

			describe("should reject anything but a non-empty string", () => {
				test.for([
					["boolean (true)", true],
					["boolean (false)", false],
					["number (positive)", 1],
					["number (negative)", -1],
					["number (NaN)", NaN],
					["string (empty)", ""],
					["object (non-empty)", { property: "value" }],
					["object (empty)", {}],
					["array (non-empty)", [1, 2, 3]],
					["array (empty)", []],
					["null", null],
					["undefined", undefined],
				])("%s", ([, input]) => {
					const wrapper = mount();
					const vm = wrapper.vm;

					vm.tabData = [basicTab, secondaryTab];

					expect(vm.isValidTabId(input)).toBe(false);
				});
			});

			describe("isActiveTab", () => {
				test("should detect the currently active tab", () => {
					const wrapper = mount();
					const vm = wrapper.vm;

					vm.tabData = [basicTab, secondaryTab];

					vm.activeTabId = basicTab.tabId;

					expect(vm.isActiveTab(basicTab.tabId)).toBe(true);
					expect(vm.isActiveTab(secondaryTab.tabId)).toBe(false);
				});
			});
		});
	});
});
