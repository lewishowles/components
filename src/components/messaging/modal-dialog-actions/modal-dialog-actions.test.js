import { createMount } from "@lewishowles/testing/vue";
import { describe, expect, test } from "vite-plus/test";
import ModalDialogActions from "./modal-dialog-actions.vue";

// Mount the dialog actions with shallow child stubs.
const mount = createMount(ModalDialogActions);

describe("modal-dialog-actions", () => {
	describe("Initialisation", () => {
		test("should exist as a Vue component", () => {
			const wrapper = mount();

			expect(wrapper.vm).toBeTypeOf("object");
		});

		test("should expose the component styling hook", () => {
			const wrapper = mount();

			expect(wrapper.attributes("data-component")).toBe("modal-dialog-actions");
		});
	});
});
