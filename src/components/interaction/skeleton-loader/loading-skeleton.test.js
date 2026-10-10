import { createMount } from "@lewishowles/testing/vue";
import { describe, expect, test } from "vite-plus/test";
import LoadingSkeleton from "./loading-skeleton.vue";

// Mount the loading wrapper with its default slots.
const mount = createMount(LoadingSkeleton);

describe("loading-skeleton", () => {
	describe("Initialisation", () => {
		test("should exist as a Vue component", () => {
			const wrapper = mount();

			expect(wrapper.vm).toBeTypeOf("object");
		});
	});

	describe("Validation", () => {
		test("shows an error if no label slot is provided", () => {
			const wrapper = mount();

			expect(wrapper.find("[data-test='loading-skeleton-no-label']").exists()).toBe(true);
		});

		test("does not render a live region if no label slot is provided", () => {
			const wrapper = mount();

			expect(wrapper.find(".sr-only[aria-live='polite']").exists()).toBe(false);
		});

		test("does not show an error if a label slot is provided", () => {
			const wrapper = mount({ slots: { label: "Loading user data" } });

			expect(wrapper.find("[data-test='loading-skeleton-no-label']").exists()).toBe(false);
		});

		test("renders the label in a polite live region", () => {
			const wrapper = mount({ slots: { label: "Loading user data" } });
			const liveRegion = wrapper.find(".sr-only[aria-live='polite']");

			expect(liveRegion.attributes("aria-live")).toBe("polite");
			expect(liveRegion.text()).toBe("Loading user data");
		});
	});
});
