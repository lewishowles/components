import { createDeepMount, createMount } from "@lewishowles/testing/vue";
import { afterEach, beforeEach, describe, expect, test, vi } from "vite-plus/test";
import { nextTick } from "vue";
import CopyContent from "./copy-content.vue";

// Provide text that tests can verify after a copy action.
const defaultProps = { content: "Content to copy" };
// Mount the component for its own DOM and emitted events.
const mount = createMount(CopyContent, { props: defaultProps });
// Render child components when their DOM is part of the assertion.
const deepMount = createDeepMount(CopyContent, { props: defaultProps });

describe("copy-content", () => {
	describe("Initialisation", () => {
		test("should exist as a Vue component", () => {
			const wrapper = mount();

			expect(wrapper.vm).toBeTypeOf("object");
		});
	});

	describe("Computed", () => {
		describe("successLabel", () => {
			test("Defaults to 'Copied' when the slot is empty", () => {
				const wrapper = mount();

				expect(wrapper.vm.successLabel).toBe("Copied");
			});

			test("Uses the slot text when provided", () => {
				const wrapper = mount({
					slots: {
						"copy-success-label": "Copied to clipboard",
					},
				});

				expect(wrapper.vm.successLabel).toBe("Copied to clipboard");
			});
		});

		describe("errorLabel", () => {
			test("Defaults to 'Error' when the slot is empty", () => {
				const wrapper = mount();

				expect(wrapper.vm.errorLabel).toBe("Error");
			});

			test("Uses the slot text when provided", () => {
				const wrapper = mount({
					slots: {
						"copy-error-label": "Failed to copy",
					},
				});

				expect(wrapper.vm.errorLabel).toBe("Failed to copy");
			});
		});
	});

	describe("Methods", () => {
		describe("announceStatus", () => {
			beforeEach(() => {
				vi.useFakeTimers();
			});

			afterEach(() => {
				vi.useRealTimers();
			});

			test("Clears the status message before setting it", async () => {
				const wrapper = mount();
				const vm = wrapper.vm;

				vm.statusMessage = "Old message";
				vm.announceStatus("New message");

				expect(vm.statusMessage).toBe("");

				vi.advanceTimersByTime(100);
				await nextTick();

				expect(vm.statusMessage).toBe("New message");
			});

			test("Re-announces when called repeatedly", async () => {
				const wrapper = mount();
				const vm = wrapper.vm;

				vm.announceStatus("Copied");

				vi.advanceTimersByTime(100);
				await nextTick();

				expect(vm.statusMessage).toBe("Copied");

				vm.announceStatus("Copied");

				expect(vm.statusMessage).toBe("");

				vi.advanceTimersByTime(100);
				await nextTick();

				expect(vm.statusMessage).toBe("Copied");
			});
		});
	});

	describe("Feedback", () => {
		beforeEach(() => {
			vi.useFakeTimers();
		});

		afterEach(() => {
			vi.useRealTimers();
		});

		test.each([
			["success", "displayCopySuccess"],
			["error", "displayCopyError"],
		])("keeps the %s feedback mounted and hides it after the timeout", async (name, method) => {
			const wrapper = deepMount();
			const feedback = wrapper.find(`[data-test="copy-content-${name}"]`);

			expect(feedback.exists()).toBe(true);
			expect(feedback.classes()).toContain("reveal-fade");
			expect(feedback.attributes("data-state")).toBe("closed");
			expect(feedback.attributes("aria-hidden")).toBe("true");

			wrapper.vm[method]();
			await nextTick();

			expect(feedback.attributes("data-state")).toBe("open");
			expect(feedback.attributes("aria-hidden")).toBeUndefined();

			vi.advanceTimersByTime(2000);
			await nextTick();

			expect(feedback.exists()).toBe(true);
			expect(feedback.attributes("data-state")).toBe("closed");
			expect(feedback.attributes("aria-hidden")).toBe("true");
		});
	});
});
