import { nextTick, toValue, unref, watch } from "vue";
import { isNonEmptyString } from "@lewishowles/helpers/string";
import { breakpointsTailwind, until, useBreakpoints } from "@vueuse/core";
import { navigationReasons } from "@/components/form/form-flow/composables/navigation-reasons.js";

/**
 * Manages focus and scrolling when a form flow changes screens or shows errors.
 *
 * @param  {object}  options
 *     The flow state, focus targets, and field operations owned by form-flow.
 * @param  {object}  options.elements
 *     The flow, error summary, and review heading focus targets.
 * @param  {object}  options.formHost
 *     The form's registered fields and field-focus action.
 * @param  {ComputedRef<boolean>}  options.haveAnyErrorSummary
 *     Whether the shared error summary has messages.
 * @param  {object}  options.screens
 *     The registered screens and their rendered elements.
 * @param  {object}  options.state
 *     The form flow's `activeScreenId`, `isShowingReview`, and
 *     `flowErrorSummary` refs. Showing flow errors writes them to
 *     `flowErrorSummary`.
 *
 * @returns  {object}
 *     The focus actions used by screen navigation.
 */
export default function useFlowFocus({
	elements,
	formHost,
	haveAnyErrorSummary,
	screens: screenState,
	state,
}) {
	// The active screen, review visibility, and flow-level errors.
	const { activeScreenId, flowErrorSummary, isShowingReview } = state;
	// The flow and heading elements that can receive focus or scrolling.
	const { errorSummaryElement, formFlow, reviewHeading } = elements;
	// The registered screens and their rendered elements.
	const { screens } = screenState;
	// The form's field focus action and registered fields.
	const { focusField, formFields } = formHost;
	// Whether the viewport is below the Tailwind `lg` breakpoint, where a
	// virtual keyboard can cover a focused field, so the field path always
	// scrolls it into view.
	const isNarrow = useBreakpoints(breakpointsTailwind).smaller("lg");

	// Each focus attempt takes the next number. An attempt that finishes after
	// a newer one has started does nothing, so it can't steal focus from where
	// the user has since moved.
	let focusGeneration = 0;
	// Initial screen registration leaves focus in place until navigation.
	let shouldSkipInitialFocus = false;
	// Only the first screen activation can suppress its focus move.
	let isBeforeFirstScreenActivation = true;
	// The field a review Change button asked to focus, until the next focus
	// attempt consumes it.
	let pendingFieldFocus = null;

	// The focus actions that screen navigation calls.
	const focusHooks = {
		focusPendingField,
		focusScreen,
		showFlowErrors,
		/**
		 * Remembers a field to focus when its screen next becomes active.
		 *
		 * @param  {string}  fieldName
		 *     The field a review Change button asked to focus.
		 */
		queueFieldFocus(fieldName) {
			pendingFieldFocus = fieldName;
		},
		/**
		 * Skips focus for the first registered screen so the flow does not take
		 * focus before the user acts. Any later screen change moves focus.
		 *
		 * @param  {string}  reason
		 *     The screen-change reason for the navigation about to happen.
		 */
		prepareScreenChange(reason) {
			if (reason === navigationReasons.INITIAL_RENDER && isBeforeFirstScreenActivation) {
				shouldSkipInitialFocus = true;
			}

			isBeforeFirstScreenActivation = false;
		},
		/**
		 * Stops any focus lookup already in flight from moving focus.
		 */
		invalidatePendingFocus() {
			focusGeneration += 1;
		},
	};

	// When the active screen changes, focus the new screen once Vue renders it,
	// except for the first screen shown at registration. The field path waits
	// for fields that register later.
	watch(
		activeScreenId,
		(destinationScreenId) => {
			if (!isNonEmptyString(destinationScreenId)) {
				return;
			}

			if (shouldSkipInitialFocus) {
				shouldSkipInitialFocus = false;

				return;
			}

			focusPendingField(destinationScreenId);
		},
		{ flush: "post" },
	);

	/**
	 * Finds a screen's rendered heading after its content mounts.
	 *
	 * @param  {string}  screenId
	 *     The destination screen ID.
	 *
	 * @returns  {Element|null}
	 *     The screen heading, when the screen is rendered.
	 */
	function getScreenHeading(screenId) {
		// The rendered screen supplies its heading for fallback focus.
		const screenElement = toValue(screens.value[screenId]?.element);

		return screenElement?.querySelector?.('[data-part="title"]') ?? null;
	}

	/**
	 * Moves focus to the shared error summary once the current screen's errors
	 * or flow-level errors have rendered.
	 *
	 * @param  {number}  [requestGeneration]
	 *     The focus generation this call belongs to. Omit for direct flow-level
	 *     errors, which always proceed without a tracked focus attempt.
	 */
	async function focusErrorSummaryBox(requestGeneration) {
		await nextTick();

		// Cancel this attempt if a later focus attempt has started.
		if (requestGeneration && requestGeneration !== focusGeneration) {
			return;
		}

		errorSummaryElement.value?.focus?.();
	}

	/**
	 * Moves focus to a field after it registers, since a screen can render
	 * before its field completes registration.
	 *
	 * @param  {string}  fieldName
	 *     The field name to focus.
	 * @param  {number}  requestGeneration
	 *     The focus generation this call belongs to.
	 *
	 * @returns  {boolean}
	 *     Whether the field was focused.
	 */
	async function focusRegisteredField(fieldName, requestGeneration) {
		if (!isNonEmptyString(fieldName)) {
			return false;
		}

		if (!formFields[fieldName]) {
			await until(() => formFields[fieldName]).toBeTruthy({
				timeout: 1000,
				throwOnTimeout: false,
			});
		}

		// Cancel when the field is absent or a later focus attempt has started.
		if (!formFields[fieldName] || requestGeneration !== focusGeneration) {
			return false;
		}

		focusField(fieldName);

		return true;
	}

	/**
	 * Scrolls the currently focused element into view. Native focus already
	 * does this in real browsers, but aligns to whichever edge needs the least
	 * scrolling, which can leave a field's own label off-screen above it;
	 * scrolling the field's own wrapper instead of the bare input keeps the
	 * label with it, and matches the flow-level scroll's "start" alignment.
	 *
	 * @param  {object}  options
	 *     Options for this scroll.
	 * @param  {boolean}  options.force
	 *     Scroll even when the target is already fully visible. The field path
	 *     sets this on narrow viewports, where the keyboard opens after focus
	 *     and hides part of the page without changing window.innerHeight. The
	 *     measurement below would call a covered field visible.
	 */
	function scrollFocusedElementIntoView({ force = false } = {}) {
		// The focused input or control identifies the field to scroll.
		const focused = document.activeElement;

		if (!focused || focused === document.body) {
			return;
		}

		// The field wrapper keeps its label visible with the focused control.
		const target = focused.closest('[data-part="field"]') ?? focused;
		// The target's position determines whether scrolling is needed.
		const { bottom, top } = target.getBoundingClientRect();

		if (force || top < 0 || bottom > window.innerHeight) {
			target.scrollIntoView?.({ block: "start" });
		}
	}

	/**
	 * Scrolls the top of the flow into view when it sits outside the viewport.
	 * Paths that focus near the top use this so content above the target, such
	 * as the step indicator, stays visible.
	 */
	function scrollFlowIntoView() {
		// The flow's top edge decides whether to scroll the whole flow.
		const flowTop = formFlow.value?.getBoundingClientRect().top;

		if (flowTop === undefined || flowTop < 0 || flowTop >= window.innerHeight) {
			formFlow.value?.scrollIntoView?.({ block: "start" });
		}
	}

	/**
	 * Focuses a screen once its content and errors have rendered, scrolling to
	 * whichever target takes focus.
	 *
	 * @param  {string}  screenId
	 *     The screen whose summary, requested field, auto-focus field, or title
	 *     should receive focus.
	 * @param  {object}  options
	 *     Focus options for this attempt.
	 * @param  {string}  options.fieldName
	 *     A field to focus instead of the screen's own auto-focus field, set by
	 *     a review Change button.
	 */
	async function focusScreen(screenId = activeScreenId.value, { fieldName } = {}) {
		// The generation identifies this asynchronous focus attempt.
		const requestGeneration = ++focusGeneration;

		await nextTick();

		// Cancel this attempt if a later focus attempt has started.
		if (requestGeneration !== focusGeneration) {
			return;
		}

		// If we have an error summary, focus it.
		if (haveAnyErrorSummary.value) {
			scrollFlowIntoView();

			await focusErrorSummaryBox(requestGeneration);

			return;
		}

		// The review screen has no per-field target; focus its own heading.
		if (isShowingReview.value) {
			scrollFlowIntoView();

			reviewHeading.value?.focus?.();

			return;
		}

		// The destination screen, which may name its own auto-focus field.
		const screen = screens.value[screenId];

		if (!screen) {
			return;
		}

		// A requested field takes precedence over the screen's focus field.
		const autoFocus = isNonEmptyString(fieldName) ? fieldName : unref(screen.autoFocus);

		// Attempt to focus the listed field.
		if (isNonEmptyString(autoFocus)) {
			if (await focusRegisteredField(autoFocus, requestGeneration)) {
				scrollFocusedElementIntoView({ force: isNarrow.value });

				return;
			}

			// Cancel this attempt if a later focus attempt has started.
			if (requestGeneration !== focusGeneration) {
				return;
			}
		}

		// Fall back to the screen heading when no field takes focus.
		scrollFlowIntoView();

		// The screen heading is the final focus target.
		const heading = getScreenHeading(screenId);

		heading?.focus?.();
		scrollFocusedElementIntoView();
	}

	/**
	 * Shows flow-level errors and moves focus to their summary.
	 *
	 * @param  {object[]}  errors
	 *     Flow-level error summary entries.
	 */
	async function showFlowErrors(errors) {
		flowErrorSummary.value = errors;

		await focusErrorSummaryBox();
	}

	/**
	 * Focuses the field requested by a review Change button once its screen is
	 * active. Clears the pending request first so later navigation cannot reuse
	 * it.
	 *
	 * @param  {string}  screenId
	 *     The screen the requested field belongs to.
	 */
	function focusPendingField(screenId) {
		// The pending field is consumed by this screen's focus attempt.
		const fieldName = pendingFieldFocus;

		pendingFieldFocus = null;

		void focusScreen(screenId, { fieldName });
	}

	return focusHooks;
}
