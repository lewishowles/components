import { createDeepMount, createMount } from "@lewishowles/testing/vue";
import { flushPromises } from "@vue/test-utils";
import { nextTick, ref } from "vue";
import { beforeEach, describe, expect, test, vi } from "vite-plus/test";

// The viewport state controlled by these tests.
const isNarrow = ref(false);

vi.mock("@vueuse/core", async (importOriginal) => ({
	...(await importOriginal()),
	useMediaQuery: () => globalThis.__floatingDetailsIsNarrow,
}));

import FloatingDetails from "./floating-details.vue";

// The component mount with shared test defaults.
const mount = createMount(FloatingDetails);
// The deep mount used to inspect rendered child components.
const mountDeep = createDeepMount(FloatingDetails);

// The mount that replaces summary-details with a stub, so tests can read the
// props passed to it.
const mountWithRawSummaryDetails = createMount(FloatingDetails, {
	global: {
		stubs: {
			SummaryDetails: {
				name: "SummaryDetails",
				inheritAttrs: false,
				template: "<div />",
			},
		},
	},
});

globalThis.__floatingDetailsIsNarrow = isNarrow;

describe("floating-details", () => {
	beforeEach(() => {
		isNarrow.value = false;
	});

	describe("Initialisation", () => {
		test("should exist as a Vue component", () => {
			const wrapper = mount();

			expect(wrapper.vm).toBeTypeOf("object");
		});

		test("allows caller attributes to override root defaults", () => {
			const wrapper = mountDeep({
				attrs: { "data-test": "custom-floating-details" },
			});

			expect(wrapper.find("details").attributes("data-test")).toBe("custom-floating-details");
		});
	});

	describe("Narrow presentation", () => {
		test("does not forward floating panel chrome when narrow and open", async () => {
			const wrapper = mount();
			const summaryDetails = wrapper.findComponent({ name: "SummaryDetails" });

			summaryDetails.vm.$emit("open");

			isNarrow.value = true;
			await nextTick();

			expect(summaryDetails.props("detailsClasses")).toBe("mbs-0");
		});

		test("removes the positioning visibility class when crossing to narrow while open", async () => {
			const wrapper = mount();
			const summaryDetails = wrapper.findComponent({ name: "SummaryDetails" });

			summaryDetails.vm.$emit("open");

			expect(wrapper.vm.isPositioning).toBe(true);

			isNarrow.value = true;
			await nextTick();

			expect(summaryDetails.props("detailsClasses")).toBe("mbs-0");
		});

		test("forwards only the disclosure props needed by summary-details", async () => {
			const wrapper = mountWithRawSummaryDetails({ props: { align: "end" } });
			const summaryDetails = wrapper.findComponent({ name: "SummaryDetails" });

			for (const narrow of [true, false]) {
				isNarrow.value = narrow;
				await nextTick();

				const forwardedProps = summaryDetails.vm.$attrs;

				expect(forwardedProps).not.toHaveProperty("floating");
				expect(forwardedProps).not.toHaveProperty("align");
				expect(forwardedProps).not.toHaveProperty("placement");
				expect(forwardedProps).not.toHaveProperty("closeWithClickOutside");
				expect(forwardedProps).toHaveProperty("closeWithEscape", !narrow);
			}
		});

		test("does not close on outside click in narrow mode", async () => {
			const wrapper = mountDeep({
				props: { closeWithClickOutside: true },
				slots: {
					default: "Details content",
					summary: "Summary",
				},
			});

			isNarrow.value = true;
			await nextTick();
			await wrapper.find('[data-test="floating-details-summary"]').trigger("click");
			await nextTick();

			const outside = document.createElement("button");

			document.body.append(outside);
			outside.dispatchEvent(new Event("pointerdown", { bubbles: true }));
			await nextTick();

			expect(wrapper.find("details").element.open).toBe(true);

			outside.remove();
		});

		test("does not close on Escape in narrow mode when sheet Escape is disabled", async () => {
			const wrapper = mountDeep({
				props: { closeWithEscape: false },
				slots: {
					default: "Details content",
					summary: "Summary",
				},
			});

			isNarrow.value = true;
			await nextTick();
			await wrapper.find('[data-test="floating-details-summary"]').trigger("click");
			await nextTick();

			window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
			await nextTick();

			expect(wrapper.find("details").element.open).toBe(true);
		});

		test("forwards the narrow sheet close label", async () => {
			const wrapper = mountDeep({
				slots: {
					"close-dialog-label": "Close account",
					summary: "Summary",
				},
			});

			isNarrow.value = true;
			await nextTick();

			expect(wrapper.find('[data-test="overlay-sheet-close"]').text()).toBe("Close account");
		});

		test("does not close when clicking teleported content", async () => {
			const wrapper = mountDeep({
				props: { closeWithClickOutside: true },
				slots: {
					default: '<button data-test="teleported-content">Content</button>',
					summary: "Summary",
				},
			});

			isNarrow.value = true;
			await nextTick();

			await wrapper.find('[data-test="floating-details-summary"]').trigger("click");
			await nextTick();
			await nextTick();

			const details = wrapper.find("details").element;
			const dialog = wrapper.find("dialog").element;
			const content = wrapper.find('[data-test="teleported-content"]').element;

			expect(dialog.open).toBe(true);
			expect(dialog.contains(content)).toBe(true);

			content.dispatchEvent(new MouseEvent("click", { bubbles: true }));
			await nextTick();

			expect(details.open).toBe(true);
		});

		test("closes when a teleported link is activated", async () => {
			const wrapper = mountDeep({
				slots: {
					default: '<a href="#" data-test="teleported-link">Link</a>',
					summary: "Summary",
				},
			});

			isNarrow.value = true;
			await nextTick();

			await wrapper.find('[data-test="floating-details-summary"]').trigger("click");
			await nextTick();
			await nextTick();

			const details = wrapper.find("details").element;
			const link = wrapper.find('[data-test="teleported-link"]').element;

			link.dispatchEvent(new MouseEvent("click", { bubbles: true }));
			await nextTick();

			expect(details.open).toBe(false);
		});

		test("closes the owning disclosure when the sheet is dismissed", async () => {
			isNarrow.value = true;

			const wrapper = mountDeep({
				slots: {
					default: "Details content",
					summary: "Summary",
				},
			});

			const details = wrapper.find("details").element;

			await wrapper.find('[data-test="floating-details-summary"]').trigger("click");
			await nextTick();

			expect(details.open).toBe(true);

			wrapper.findComponent({ name: "OverlaySheet" }).vm.$emit("dismiss");

			expect(details.open).toBe(false);
		});
	});

	describe("Wide presentation", () => {
		test("starts positioning synchronously when opened", () => {
			const wrapper = mount();
			const summaryDetails = wrapper.findComponent({ name: "SummaryDetails" });

			summaryDetails.vm.$emit("open");

			expect(wrapper.vm.isPositioning).toBe(true);
		});

		test("positions the panel again when returning from the narrow sheet", async () => {
			const wrapper = mount();
			const summaryDetails = wrapper.findComponent({ name: "SummaryDetails" });

			summaryDetails.vm.$emit("open");
			await nextTick();
			await nextTick();

			const previousPositioningTick = wrapper.vm.positioningTick;

			isNarrow.value = true;

			await nextTick();

			isNarrow.value = false;

			await nextTick();
			await flushPromises();

			expect(wrapper.vm.positioningTick).toBeGreaterThan(previousPositioningTick);
		});

		test("cancels summary-details' default margin below the trigger", async () => {
			const wrapper = mountDeep({
				slots: { default: "Details content", summary: "Summary" },
			});

			await wrapper.find('[data-test="floating-details-summary"]').trigger("click");
			await nextTick();

			const contentClasses = wrapper.find('[data-test="floating-details-content"]').classes();

			expect(contentClasses).toContain("mbs-1");
			expect(contentClasses).toContain("reveal-fade-down");
			expect(contentClasses).not.toContain("mbs-0");
			expect(contentClasses).not.toContain("mbe-1");
		});

		test("cancels summary-details' default margin above the trigger", async () => {
			const wrapper = mountDeep({
				props: { placement: "above" },
				slots: { default: "Details content", summary: "Summary" },
			});

			await wrapper.find('[data-test="floating-details-summary"]').trigger("click");
			await nextTick();

			const contentClasses = wrapper.find('[data-test="floating-details-content"]').classes();

			expect(contentClasses).toContain("mbe-1");
			expect(contentClasses).toContain("reveal-fade-up");
			expect(contentClasses).toContain("mbs-0");
			expect(contentClasses).not.toContain("mbs-1");
		});

		test("closes on outside pointerdown without moving focus", async () => {
			const wrapper = mountDeep({
				slots: {
					default: "Details content",
					summary: "Summary",
				},
			});

			const summary = wrapper.find('[data-test="floating-details-summary"]');

			await summary.trigger("click");
			await nextTick();

			const outside = document.createElement("button");

			document.body.append(outside);
			outside.focus();
			outside.dispatchEvent(new Event("pointerdown", { bubbles: true }));
			outside.click();
			await nextTick();

			expect(wrapper.find("details").element.open).toBe(false);
			expect(outside).toBe(document.activeElement);

			outside.remove();
		});

		test("ignores pointerdown on the summary element", async () => {
			const wrapper = mountDeep({
				slots: {
					default: "Details content",
					summary: "Summary",
				},
			});

			const summary = wrapper.find('[data-test="floating-details-summary"]');

			await summary.trigger("click");
			await nextTick();
			summary.element.dispatchEvent(new Event("pointerdown", { bubbles: true }));
			await nextTick();

			expect(wrapper.find("details").element.open).toBe(true);
		});

		test("does not close on outside pointerdown when closeWithClickOutside is false", async () => {
			const wrapper = mountDeep({
				props: { closeWithClickOutside: false },
				slots: {
					default: "Details content",
					summary: "Summary",
				},
			});

			const summary = wrapper.find('[data-test="floating-details-summary"]');

			await summary.trigger("click");
			await nextTick();

			const outside = document.createElement("button");

			document.body.append(outside);
			outside.dispatchEvent(new Event("pointerdown", { bubbles: true }));
			outside.click();
			await nextTick();

			expect(wrapper.find("details").element.open).toBe(true);

			outside.remove();
		});
	});

	describe("Wide positioning", () => {
		test("uses fixed positioning without making the disclosure root a containing block", () => {
			const wrapper = mountWithRawSummaryDetails();
			const summaryDetails = wrapper.findComponent({ name: "SummaryDetails" });
			const detailsClasses = summaryDetails.vm.$attrs.detailsClasses;

			expect(detailsClasses).toContain("fixed");
			expect(detailsClasses).not.toContain("absolute");
			expect(summaryDetails.vm.$attrs.class).not.toContain("relative");
		});

		test("positions the panel below the summary trigger", async () => {
			const wrapper = mountDeep({
				slots: { default: "Details content", summary: "Summary" },
			});

			const summary = wrapper.find('[data-test="floating-details-summary"]');

			vi.spyOn(summary.element, "getBoundingClientRect").mockReturnValue({
				bottom: 132,
				left: 300,
				right: 420,
				top: 100,
			});

			await summary.trigger("click");
			await nextTick();
			await nextTick();

			const details = wrapper.find("details").element;

			expect(details.style.getPropertyValue("--floating-details-top")).toBe("132px");
			expect(details.style.getPropertyValue("--floating-details-inline-start")).toBe("300px");
		});

		test("removes the start coordinate after the panel flips to end", async () => {
			vi.stubGlobal("innerWidth", 800);
			// Defer the callback. Running it inline clears the composable's
			// frame guard before requestAnimationFrame returns the ID that sets
			// it. The guard then stays set, so the resize below never
			// remeasures or flips the panel.
			vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
				queueMicrotask(callback);

				return 1;
			});

			try {
				const wrapper = mountDeep({
					props: { align: "start" },
					slots: { default: "Details content", summary: "Summary" },
				});

				const content = wrapper.find('[data-test="floating-details-content"]');
				const summary = wrapper.find('[data-test="floating-details-summary"]');

				let summaryRectangle = { bottom: 132, left: 0, right: 50, top: 100 };

				Object.defineProperty(content.element, "offsetWidth", { value: 200 });
				vi.spyOn(summary.element, "getBoundingClientRect").mockImplementation(
					() => summaryRectangle,
				);

				await summary.trigger("click");
				await nextTick();
				await nextTick();

				const details = wrapper.find("details").element;

				expect(details.style.getPropertyValue("--floating-details-inline-start")).toBe("0px");
				expect(details.style.getPropertyValue("--floating-details-inline-end")).toBe("");

				summaryRectangle = { bottom: 132, left: 700, right: 750, top: 100 };
				window.dispatchEvent(new Event("resize"));
				// The first tick runs the queued animation frame measurement.
				// The second applies the resulting alignment to the element's
				// style.
				await nextTick();
				await nextTick();

				expect(details.style.getPropertyValue("--floating-details-inline-start")).toBe("");
				expect(details.style.getPropertyValue("--floating-details-inline-end")).toBe("50px");
			} finally {
				vi.restoreAllMocks();
				vi.unstubAllGlobals();
			}
		});
	});
});
