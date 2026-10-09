import { afterEach, describe, expect, test, vi } from "vite-plus/test";
import { createDeepMount } from "@lewishowles/testing/vue";

import ModalDialog from "./modal-dialog.vue";

// The visible slot content shared by these component tests.
const defaultSlots = { title: "Modal dialog title" };
// Mount the titled dialog with its real child components.
const mount = createDeepMount(ModalDialog, { slots: defaultSlots });

afterEach(() => {
	vi.restoreAllMocks();
});

describe("modal-dialog", () => {
	describe("Initialisation", () => {
		test("should exist as a Vue component", () => {
			const wrapper = mount();

			expect(wrapper.vm).toBeTypeOf("object");
		});
	});

	describe("Computed", () => {
		describe("dialogRole", () => {
			test("should be alertdialog when variant is alert", () => {
				const wrapper = mount({ variant: "alert" });

				expect(wrapper.vm.dialogRole).toBe("alertdialog");
			});

			test("should be null for the default dialog variant", () => {
				const wrapper = mount({ variant: "dialog" });

				expect(wrapper.vm.dialogRole).toBeNull();
			});
		});

		describe("ariaLabelledby", () => {
			test("should be set when a title slot is provided", () => {
				const wrapper = mount({ slots: { title: "Dialog title" } });

				expect(wrapper.vm.ariaLabelledby).toBeTruthy();
			});

			test("should be null when no title slot is provided", () => {
				const wrapper = mount({ slots: { title: null } });

				expect(wrapper.vm.ariaLabelledby).toBeNull();
			});
		});

		describe("ariaDescribedby", () => {
			test("should be set when variant is alert", () => {
				const wrapper = mount({ variant: "alert" });

				expect(wrapper.vm.ariaDescribedby).toBeTruthy();
			});

			test("should be null for the default dialog variant", () => {
				const wrapper = mount();

				expect(wrapper.vm.ariaDescribedby).toBeNull();
			});
		});

		describe("baseModalProps", () => {
			test("forwards inert to base-modal", () => {
				const wrapper = mount({ inert: true });

				expect(wrapper.vm.baseModalProps.inert).toBe(true);
			});

			test("defaults inert to false", () => {
				const wrapper = mount();

				expect(wrapper.vm.baseModalProps.inert).toBe(false);
			});
		});
	});

	describe("Accessibility", () => {
		test("does not warn when aria-label provides the accessible name", () => {
			const warning = vi.spyOn(console, "warn").mockImplementation(() => {});

			mount({
				slots: { title: null },
				attrs: { "aria-label": "Primary navigation" },
			});

			expect(warning).not.toHaveBeenCalledWith(
				"[modal-dialog] No accessible label found. Provide a `title` slot, `aria-label`, or `aria-labelledby`.",
			);
		});
	});

	describe("Events", () => {
		test("re-emits dialog:close when base-modal closes", async () => {
			const wrapper = mount();

			await wrapper.find('[data-test="modal-dialog-close"]').trigger("click");

			expect(wrapper.emitted("dialog:close")).not.toBeUndefined();
		});
	});
});
