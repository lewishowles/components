import { computed, nextTick, onUnmounted, ref, unref } from "vue";

/**
 * Positions a floating panel relative to a trigger. Placement (`"above"` /
 * `"below"`) and alignment (`"start"` / `"end"`) flip independently when the
 * panel would clip the viewport edge. If neither side fits, the preferred side
 * is kept.
 *
 * Scroll and resize listeners are added on open and removed on close (or when
 * the component unmounts).
 *
 * @param  {object}  options
 *     The trigger, panel, and preferred position.
 * @param  {object}  options.triggerElement
 *     A reactive ref resolving to the trigger DOM element, or a Vue component
 *     instance whose `$el` property points to the root DOM element.
 * @param  {object}  options.panelElement
 *     A reactive ref resolving to the floating panel DOM element, or a Vue
 *     component instance whose `$el` property points to the root DOM element.
 * @param  {string|object}  options.initialPlacement
 *     The preferred placement: `"above"` or `"below"`. Defaults to `"below"`.
 * @param  {string|object}  options.initialAlign
 *     The preferred alignment: `"start"` or `"end"`. Defaults to `"start"`.
 *
 * @returns  {object}
 *     The resolved placement, alignment, and open and close handlers.
 */
export function useFloatingPosition({
	triggerElement,
	panelElement,
	initialPlacement,
	initialAlign,
}) {
	// The resolved placement after measuring available viewport space.
	const computedPlacement = ref(unref(initialPlacement));
	// The resolved alignment after measuring available viewport space.
	const computedAlign = ref(unref(initialAlign));
	// Whether the panel is hidden while positioning is being measured, to
	// prevent a layout flash while the panel jumps to its final position.
	const isPositioning = ref(false);
	// Changes whenever positioning is recalculated.
	const positioningTick = ref(0);

	// Pending requestAnimationFrame ID, used to throttle scroll and resize
	// handlers.
	let animationFrame = null;

	// The gap class to apply between the trigger and the panel, kept in sync
	// with the resolved placement.
	const placementClasses = computed(() => {
		if (computedPlacement.value === "above") {
			return "mbe-1";
		}

		return "mbs-1";
	});

	/**
	 * Resolve the DOM element from a ref that may point to either a raw DOM
	 * element or a Vue component instance (accessed via `$el`).
	 *
	 * @param  {object}  element
	 *     A ref to a DOM element or a Vue component instance.
	 *
	 * @returns  {HTMLElement | null}
	 *     The DOM element, or null when no element is available.
	 */
	function resolveElement(element) {
		// The ref's current DOM element or component instance.
		const value = unref(element);

		return value?.$el ?? value ?? null;
	}

	/**
	 * Measure available viewport space around the trigger and flip placement or
	 * alignment when the panel would clip the viewport edge. Each axis is
	 * assessed independently; the preferred side is kept when neither fits.
	 */
	function updatePositioning() {
		positioningTick.value += 1;

		// The current trigger element used to measure available space.
		const triggerEl = resolveElement(triggerElement);
		// The panel element whose size determines whether each side fits.
		const panelEl = resolveElement(panelElement);

		if (!triggerEl || !panelEl) {
			return;
		}

		// The trigger's bounds within the viewport.
		const triggerRect = triggerEl.getBoundingClientRect();
		// The panel's measured height.
		const panelHeight = panelEl.offsetHeight;
		// The panel's measured width.
		const panelWidth = panelEl.offsetWidth;
		// The available space below the trigger.
		const spaceBelow = window.innerHeight - triggerRect.bottom;
		// The available space above the trigger.
		const spaceAbove = triggerRect.top;
		// The space between the trigger's start edge and the viewport's end
		// edge.
		const spaceFromStart = window.innerWidth - triggerRect.left;
		// The space between the trigger's end edge and the viewport's start
		// edge.
		const spaceFromEnd = triggerRect.right;
		// Whether the panel fits below the trigger.
		const fitsBelow = panelHeight <= spaceBelow;
		// Whether the panel fits above the trigger.
		const fitsAbove = panelHeight <= spaceAbove;
		// Whether a start-aligned panel fits before the viewport's end edge.
		const fitsStart = panelWidth <= spaceFromStart;
		// Whether an end-aligned panel fits before the viewport's start edge.
		const fitsEnd = panelWidth <= spaceFromEnd;

		if (initialPlacement.value === "below") {
			computedPlacement.value = !fitsBelow && fitsAbove ? "above" : "below";
		} else {
			computedPlacement.value = !fitsAbove && fitsBelow ? "below" : "above";
		}

		if (initialAlign.value === "start") {
			computedAlign.value = !fitsStart && fitsEnd ? "end" : "start";
		} else {
			computedAlign.value = !fitsEnd && fitsStart ? "start" : "end";
		}
	}

	/**
	 * Ensure that positioning recalculates at most once per animation frame
	 * during scroll and resize.
	 */
	function schedulePositioningUpdate() {
		if (animationFrame !== null) {
			return;
		}

		animationFrame = requestAnimationFrame(() => {
			updatePositioning();

			animationFrame = null;
		});
	}

	/**
	 * Reset the panel to its preferred position, measure the available space,
	 * and reveal the panel. Call this when the panel opens.
	 *
	 * Scroll and resize listeners are attached before the first measurement and
	 * stay attached until the panel closes. A second measurement runs on the
	 * next frame, so the panel follows a trigger that is still moving as it
	 * opens.
	 */
	async function handleOpen() {
		computedPlacement.value = initialPlacement.value;
		computedAlign.value = initialAlign.value;
		isPositioning.value = true;

		await nextTick();

		// Listen before measuring, so a scroll that settles while the panel is
		// opening still moves the panel with its trigger.
		window.addEventListener("scroll", schedulePositioningUpdate, { capture: true, passive: true });
		window.addEventListener("resize", schedulePositioningUpdate, { passive: true });

		updatePositioning();

		// Measure again before the frame paints, in case the trigger is still
		// settling as the panel opens.
		schedulePositioningUpdate();

		isPositioning.value = false;

		// Wait for the DOM update that removes the `invisible` class before
		// returning, so callers that focus panel children find a visible
		// element.
		await nextTick();
	}

	/**
	 * Remove scroll and resize listeners and cancel any pending animation
	 * frame. Call this when the floating panel closes.
	 */
	function handleClose() {
		window.removeEventListener("scroll", schedulePositioningUpdate, { capture: true });
		window.removeEventListener("resize", schedulePositioningUpdate);

		if (animationFrame !== null) {
			cancelAnimationFrame(animationFrame);

			animationFrame = null;
		}
	}

	// Clean up listeners if the component unmounts while the panel is open.
	onUnmounted(() => {
		handleClose();
	});

	return {
		computedPlacement,
		computedAlign,
		isPositioning,
		placementClasses,
		positioningTick,
		handleOpen,
		handleClose,
	};
}
