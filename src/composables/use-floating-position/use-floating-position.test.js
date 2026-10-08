import { afterEach, beforeEach, describe, expect, test, vi } from "vite-plus/test";
import { defineComponent, h, nextTick, ref } from "vue";
import { mount } from "@vue/test-utils";
import { useFloatingPosition } from "./use-floating-position.js";

describe("useFloatingPosition", () => {
	beforeEach(() => {
		vi.stubGlobal("innerHeight", 600);
		vi.stubGlobal("innerWidth", 800);
		vi.spyOn(window, "addEventListener").mockImplementation(() => {});
		vi.spyOn(window, "removeEventListener").mockImplementation(() => {});

		// Defer the callback rather than running it inline, so the frame that
		// handleOpen schedules does not run part way through it.
		vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
			queueMicrotask(callback);

			return 1;
		});

		vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});
	});

	afterEach(() => {
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
	});

	describe("Initialisation", () => {
		test("Initialises", () => {
			const { instance } = createComposable();

			expect(instance).toBeTypeOf("object");
		});

		test("computedPlacement matches initialPlacement", () => {
			const { instance } = createComposable({ placement: "above" });

			expect(instance.computedPlacement.value).toBe("above");
		});

		test("computedAlign matches initialAlign", () => {
			const { instance } = createComposable({ align: "end" });

			expect(instance.computedAlign.value).toBe("end");
		});

		test("isPositioning is false on creation", () => {
			const { instance } = createComposable();

			expect(instance.isPositioning.value).toBe(false);
		});
	});

	describe("Computed", () => {
		describe("placementClasses", () => {
			test("Returns mbs-1 when placed below", () => {
				const { instance } = createComposable({ placement: "below" });

				expect(instance.placementClasses.value).toBe("mbs-1");
			});

			test("Returns mbe-1 when placed above", () => {
				const { instance } = createComposable();

				instance.computedPlacement.value = "above";

				expect(instance.placementClasses.value).toBe("mbe-1");
			});
		});
	});

	describe("Methods", () => {
		describe("handleOpen", () => {
			test("Attaches scroll and resize listeners", async () => {
				const { instance } = createComposable();

				await instance.handleOpen();

				expect(window.addEventListener).toHaveBeenCalledWith("scroll", expect.any(Function), {
					capture: true,
					passive: true,
				});

				expect(window.addEventListener).toHaveBeenCalledWith("resize", expect.any(Function), {
					passive: true,
				});
			});

			test("Queues a remeasure after the initial measurement", async () => {
				const frameCallbacks = [];

				window.requestAnimationFrame.mockImplementation((callback) => {
					frameCallbacks.push(callback);

					return frameCallbacks.length;
				});

				const { instance } = createComposable();
				const openPromise = instance.handleOpen();

				await nextTick();

				const initialTick = instance.positioningTick.value;

				expect(frameCallbacks).toHaveLength(1);

				frameCallbacks[0]();

				expect(instance.positioningTick.value).toBe(initialTick + 1);

				await openPromise;
			});

			test("Remeasures when scroll occurs before opening resolves", async () => {
				const frameCallbacks = [];

				window.requestAnimationFrame.mockImplementation((callback) => {
					frameCallbacks.push(callback);

					return frameCallbacks.length;
				});

				const { instance } = createComposable();
				const openPromise = instance.handleOpen();

				await nextTick();

				const initialTick = instance.positioningTick.value;

				const scrollHandler = window.addEventListener.mock.calls.find(
					([eventName]) => eventName === "scroll",
				)?.[1];

				expect(scrollHandler).toBeTypeOf("function");
				expect(frameCallbacks).toHaveLength(1);

				frameCallbacks[0]();

				expect(instance.positioningTick.value).toBe(initialTick + 1);

				scrollHandler();

				expect(frameCallbacks).toHaveLength(2);

				frameCallbacks[1]();

				expect(instance.positioningTick.value).toBe(initialTick + 2);

				await openPromise;
			});

			test("isPositioning is false after positioning completes", async () => {
				const { instance } = createComposable();

				await instance.handleOpen();

				expect(instance.isPositioning.value).toBe(false);
			});

			test("increments positioningTick when geometry is measured again", async () => {
				const { instance } = createComposable({
					trigger: { bottom: 50, top: 0 },
					panel: { height: 100 },
				});

				await instance.handleOpen();

				const initialTick = instance.positioningTick.value;

				const resizeHandler = window.addEventListener.mock.calls.find(
					([eventName]) => eventName === "resize",
				)?.[1];

				expect(resizeHandler).toBeTypeOf("function");

				resizeHandler();
				await nextTick();

				expect(instance.positioningTick.value).toBe(initialTick + 1);
			});

			describe("Placement resolution", () => {
				test("Keeps preferred placement below when there is enough space", async () => {
					const { instance } = createComposable({
						placement: "below",
						trigger: { top: 0, bottom: 50 },
						panel: { height: 100 },
					});

					await instance.handleOpen();

					expect(instance.computedPlacement.value).toBe("below");
				});

				test("Flips to above when there is not enough space below", async () => {
					const { instance } = createComposable({
						placement: "below",
						trigger: { top: 500, bottom: 550 },
						panel: { height: 100 },
					});

					await instance.handleOpen();

					expect(instance.computedPlacement.value).toBe("above");
				});

				test("Keeps preferred placement below when neither side fits", async () => {
					vi.stubGlobal("innerHeight", 60);

					const { instance } = createComposable({
						placement: "below",
						trigger: { top: 30, bottom: 50 },
						panel: { height: 100 },
					});

					await instance.handleOpen();

					expect(instance.computedPlacement.value).toBe("below");
				});

				test("Flips to below when preferred above but not enough space above", async () => {
					const { instance } = createComposable({
						placement: "above",
						trigger: { top: 20, bottom: 70 },
						panel: { height: 100 },
					});

					await instance.handleOpen();

					expect(instance.computedPlacement.value).toBe("below");
				});
			});

			describe("Alignment resolution", () => {
				test("Keeps start alignment when there is enough space", async () => {
					const { instance } = createComposable({
						align: "start",
						trigger: { left: 0, right: 200 },
						panel: { width: 100 },
					});

					await instance.handleOpen();

					expect(instance.computedAlign.value).toBe("start");
				});

				test("Flips to end when there is not enough space from start", async () => {
					const { instance } = createComposable({
						align: "start",
						trigger: { left: 700, right: 800 },
						panel: { width: 200 },
					});

					await instance.handleOpen();

					expect(instance.computedAlign.value).toBe("end");
				});

				test("Keeps preferred start alignment when neither side fits", async () => {
					vi.stubGlobal("innerWidth", 150);

					const { instance } = createComposable({
						align: "start",
						trigger: { left: 50, right: 100 },
						panel: { width: 200 },
					});

					await instance.handleOpen();

					expect(instance.computedAlign.value).toBe("start");
				});
			});
		});

		describe("handleClose", () => {
			test("Removes scroll and resize listeners", async () => {
				const { instance } = createComposable();

				await instance.handleOpen();
				instance.handleClose();

				expect(window.removeEventListener).toHaveBeenCalledWith("scroll", expect.any(Function), {
					capture: true,
				});

				expect(window.removeEventListener).toHaveBeenCalledWith("resize", expect.any(Function));
			});
		});
	});

	describe("Lifecycle", () => {
		test("Removes scroll listener on unmount", async () => {
			const { instance, wrapper } = createComposable();

			await instance.handleOpen();
			wrapper.unmount();

			expect(window.removeEventListener).toHaveBeenCalledWith("scroll", expect.any(Function), {
				capture: true,
			});
		});

		test("Removes resize listener on unmount", async () => {
			const { instance, wrapper } = createComposable();

			await instance.handleOpen();
			wrapper.unmount();

			expect(window.removeEventListener).toHaveBeenCalledWith("resize", expect.any(Function));
		});
	});
});

/**
 * Mount the positioning composable inside a component for lifecycle tests.
 *
 * @param  {object}  [options]
 *     The preferred position and mock element dimensions.
 * @param  {string}  [options.placement="below"]
 *     The preferred side of the trigger.
 * @param  {string}  [options.align="start"]
 *     The preferred alignment against the trigger.
 * @param  {object}  [options.trigger={}]
 *     The mock trigger dimensions.
 * @param  {object}  [options.panel={}]
 *     The mock panel dimensions.
 *
 * @returns  {object}
 *     The composable instance and its mounted wrapper.
 */
function createComposable({ placement = "below", align = "start", trigger = {}, panel = {} } = {}) {
	const props = {
		triggerElement: ref(createMockElement(trigger)),
		panelElement: ref(createMockElement(panel)),
		initialPlacement: ref(placement),
		initialAlign: ref(align),
	};

	let composableInstance;

	const component = defineComponent({
		/**
		 * Create the positioning state within the mounted component.
		 *
		 * @returns  {Function}
		 *     A minimal render function for the test component.
		 */
		setup() {
			composableInstance = useFloatingPosition(props);

			return () => h("div");
		},
	});

	const wrapper = mount(component);

	return {
		instance: composableInstance,
		wrapper,
	};
}

/**
 * Provide element dimensions for viewport positioning tests.
 *
 * @param  {object}  [dimensions]
 *     The dimensions and bounds to expose on the mock element.
 * @param  {number}  [dimensions.height=50]
 *     The element height.
 * @param  {number}  [dimensions.width=100]
 *     The element width.
 * @param  {number}  [dimensions.top=0]
 *     The top edge of the element.
 * @param  {number}  [dimensions.right=200]
 *     The right edge of the element.
 * @param  {number}  [dimensions.bottom=50]
 *     The bottom edge of the element.
 * @param  {number}  [dimensions.left=0]
 *     The left edge of the element.
 *
 * @returns  {object}
 *     An element double with bounds and size properties.
 */
function createMockElement({
	height = 50,
	width = 100,
	top = 0,
	right = 200,
	bottom = 50,
	left = 0,
} = {}) {
	return {
		getBoundingClientRect: () => ({ top, right, bottom, left }),
		offsetHeight: height,
		offsetWidth: width,
	};
}
