import { createMount } from "@lewishowles/testing/vue";
import { afterEach, describe, expect, test, vi } from "vite-plus/test";
import SummaryDetails from "./summary-details.vue";

// The summary slot gives the trigger an accessible name in most tests.
const defaultSlots = { summary: "Summary details title" };

// Mounts the disclosure with its named summary slot.
const mount = createMount(SummaryDetails, { slots: defaultSlots });

// The warning explains how to give the trigger an accessible name.
const missingSummaryWarning =
	"[summary-details] No accessible name found for the trigger. Provide a `summary` slot.";

afterEach(() => {
	vi.restoreAllMocks();
});

describe("summary-details", () => {
	describe("Initialisation", () => {
		test("should exist as a Vue component", () => {
			const wrapper = mount();

			expect(wrapper.vm).toBeTypeOf("object");
		});
	});

	describe("Methods", () => {
		describe("toggleDetails", () => {
			test("should open the details when closed", () => {
				const wrapper = mount();

				wrapper.vm.toggleDetails();

				expect(wrapper.vm.isOpen).toBe(true);
			});

			test("should close the details when open", () => {
				const wrapper = mount({ open: true });

				wrapper.vm.toggleDetails();

				expect(wrapper.vm.isOpen).toBe(false);
			});
		});
	});

	describe("Exposed", () => {
		test("should expose summaryElement as a DOM element", () => {
			const wrapper = mount();

			expect(wrapper.vm.summaryElement).toBeInstanceOf(Element);
		});

		test("should expose contentElement as a DOM element", () => {
			const wrapper = mount();

			expect(wrapper.vm.contentElement).toBeInstanceOf(Element);
		});
	});

	describe("Escape key", () => {
		test("should not call preventDefault when closed", () => {
			mount({ closeWithEscape: true });

			const event = new KeyboardEvent("keydown", { key: "Escape", bubbles: true });
			const preventDefaultSpy = vi.spyOn(event, "preventDefault");

			window.dispatchEvent(event);

			expect(preventDefaultSpy).not.toHaveBeenCalled();
		});
	});

	describe("Accessibility", () => {
		test("warns when the summary slot is empty", () => {
			const warning = vi.spyOn(console, "warn").mockImplementation(() => {});

			mount({ slots: { summary: null } });

			expect(warning).toHaveBeenCalledWith(missingSummaryWarning);
		});

		test("does not warn when the summary slot has content", () => {
			const warning = vi.spyOn(console, "warn").mockImplementation(() => {});

			mount();

			expect(warning).not.toHaveBeenCalledWith(missingSummaryWarning);
		});
	});

	describe("Computed", () => {
		describe("contentRole", () => {
			test("should return 'status' when toggletip is true", () => {
				const wrapper = mount({ toggletip: true });

				expect(wrapper.vm.contentRole).toBe("status");
			});

			test("should return null when toggletip is false", () => {
				const wrapper = mount({ toggletip: false });

				expect(wrapper.vm.contentRole).toBeNull();
			});
		});

		describe("contentLive", () => {
			test("should return 'polite' when toggletip is true", () => {
				const wrapper = mount({ toggletip: true });

				expect(wrapper.vm.contentLive).toBe("polite");
			});

			test("should return null when toggletip is false", () => {
				const wrapper = mount({ toggletip: false });

				expect(wrapper.vm.contentLive).toBeNull();
			});
		});

		describe("currentIcon", () => {
			test("should show the appropriate default icons", () => {
				const wrapper = mount();
				const vm = wrapper.vm;

				expect(vm.currentIcon).toBe("icon-chevron-down");

				vm.isOpen = true;

				expect(vm.currentIcon).toBe("icon-chevron-up");
			});

			test("should allow default icons to be overridden", () => {
				const wrapper = mount({ iconClosed: "icon-arrow-right", iconOpen: "icon-arrow-left" });
				const vm = wrapper.vm;

				expect(vm.currentIcon).toBe("icon-arrow-right");

				vm.isOpen = true;

				expect(vm.currentIcon).toBe("icon-arrow-left");
			});

			test("should allow a single icon override", () => {
				const wrapper = mount({ icon: "icon-user" });
				const vm = wrapper.vm;

				expect(vm.currentIcon).toBe("icon-user");

				vm.isOpen = true;

				expect(vm.currentIcon).toBe("icon-user");
			});
		});
	});
});
