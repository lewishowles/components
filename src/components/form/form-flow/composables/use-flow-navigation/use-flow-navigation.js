import { nextTick, unref } from "vue";
import { isNonEmptyArray } from "@lewishowles/helpers/array";
import { isNonEmptyString } from "@lewishowles/helpers/string";
import { navigationReasons } from "@/components/form/form-flow/composables/navigation-reasons.js";

/**
 * Moves a form flow between screens: validates the current screen on Continue,
 * submit or open review from the last screen, go back, jump to a field from
 * review, and advance automatically when a screen's auto-advance field changes.
 * Focus stays with form-flow, which passes in the focus actions as
 * `focusHooks`.
 *
 * @param  {object}  options
 *     The root state, sibling composables, component props, and event emitter.
 * @param  {function}  options.emit
 *     The form flow's emit, used for `screen-change`.
 * @param  {object}  options.focusHooks
 *     The focus actions from useFlowFocus: `focusPendingField`, `focusScreen`,
 *     `invalidatePendingFocus`, `prepareScreenChange`, `queueFieldFocus`, and
 *     `showFlowErrors`. Navigation calls `prepareScreenChange` before moving to
 *     a screen, and `invalidatePendingFocus` when it cancels navigation.
 * @param  {object}  options.formHost
 *     The form's values, errors, validation, and submission operations.
 * @param  {object}  options.props
 *     The form flow's props. `enableReview` and `fieldErrors` are read when
 *     needed, so later prop changes are picked up.
 * @param  {object}  options.screens
 *     The registered screens and their derived navigation state.
 * @param  {object}  options.state
 *     The form flow's `activeScreenId`, `isShowingReview`, and
 *     `flowErrorSummary` refs. Navigation sets the destination screen, opens
 *     and closes review, and clears flow-level errors.
 *
 * @returns  {object}
 *     The navigation actions form-flow binds to its template and screen
 *     registration, plus `enableAutoAdvance` for form-flow after mounting.
 */
export default function useFlowNavigation({
	emit,
	focusHooks,
	formHost,
	props,
	screens: screenState,
	state,
}) {
	// Shared state identifies the active screen, review, and flow-level errors.
	const { activeScreenId, flowErrorSummary, isShowingReview } = state;

	// Screen state determines which destinations and fields are available.
	const {
		activeScreenIndex,
		canGoBack,
		haveActiveScreen,
		haveActiveScreenErrors,
		haveEmptyFlow,
		isLastScreen,
		markScreenComplete,
		screenFieldNames,
		screenFieldNamesById,
		screenIds,
		screens,
	} = screenState;

	// The form host supplies values, validation, and submission actions.
	const {
		fieldErrorsFor,
		formData,
		formLevelErrors,
		handleFormSubmit,
		isSubmitting,
		normaliseFieldErrors,
		resetSubmitButton,
		submitErrors,
		updateFieldValue,
		validate,
	} = formHost;

	// Whether a user's change can auto-advance the flow. It stays false until
	// form-flow mounts, so initial data never advances it.
	let isAutoAdvanceReady = false;
	// Whether the next model update came from a native input or change event,
	// the only sign that the user made it. The next field update consumes it.
	let hasUserInputEvent = false;
	// A newer change or navigation advances the generation so an older
	// validation result cannot move the flow.
	let autoAdvanceGeneration = 0;

	/**
	 * Lets a user's change to an auto-advance field move the flow. form-flow
	 * calls this once mounted, so initial values never advance the flow.
	 */
	function enableAutoAdvance() {
		isAutoAdvanceReady = true;
	}

	/**
	 * Cancels pending auto-advance and focus after the active screen
	 * disappears.
	 */
	function invalidatePendingNavigation() {
		autoAdvanceGeneration += 1;

		focusHooks.invalidatePendingFocus();
	}

	/**
	 * Records that the next field update came from a native input or change
	 * event.
	 */
	function handleUserFieldInput() {
		hasUserInputEvent = true;
	}

	/**
	 * Updates a field value and starts automatic progression when the change
	 * came directly from the user.
	 *
	 * @param  {string}  name
	 *     The field name.
	 * @param  {unknown}  value
	 *     The new field value.
	 */
	async function updateFieldValueAndAutoAdvance(name, value) {
		// The previous value, so an update to the same value is ignored.
		const previousValue = formData.value?.[name];
		// The input signal belongs to this update only.
		const wasUserInput = hasUserInputEvent;

		hasUserInputEvent = false;

		await updateFieldValue(name, value);

		if (Object.is(previousValue, value)) {
			return;
		}

		if (wasUserInput) {
			startAutoAdvance(name);
		}
	}

	/**
	 * Starts validation for a screen's configured field after a direct user
	 * change.
	 *
	 * @param  {string}  fieldName
	 *     The field name that changed.
	 */
	function startAutoAdvance(fieldName) {
		// Automatic navigation begins from the currently visible screen.
		const sourceScreenId = activeScreenId.value;

		if (
			!isAutoAdvanceReady ||
			!isNonEmptyString(sourceScreenId) ||
			unref(screens.value[sourceScreenId]?.autoAdvance) !== fieldName
		) {
			return;
		}

		// The generation cancels an older automatic navigation attempt.
		const requestGeneration = ++autoAdvanceGeneration;

		void navigateForward({
			reason: navigationReasons.AUTOMATIC,
			/**
			 * Checks whether this automatic navigation is still current.
			 *
			 * @returns  {boolean}
			 *     Whether no newer change or navigation has started since.
			 */
			isRequestStillCurrent: () => autoAdvanceGeneration === requestGeneration,
		});
	}

	/**
	 * Finds errors with no registered screen, so they appear in the flow-level
	 * summary instead of being routed to a screen.
	 *
	 * @returns  {object[]}
	 *     Flow-level error summary entries.
	 */
	function getFlowLevelErrors() {
		// Registered fields have screen-specific error summaries.
		const registeredFieldNames = new Set(screenFieldNames.value);
		// Unregistered field errors appear in the flow-level summary.
		const flowErrors = [];
		// Duplicate error messages appear only once in that summary.
		const seenErrorKeys = new Set();
		// Form-level rules, submit errors, and errors passed in through the
		// fieldErrors prop.
		const errorSources = [formLevelErrors.value, submitErrors.value, props.fieldErrors];

		for (const source of errorSources) {
			for (const [fieldName, value] of Object.entries(source ?? {})) {
				if (registeredFieldNames.has(fieldName)) {
					continue;
				}

				for (const message of normaliseFieldErrors(value)) {
					// The field and message identify a duplicate error.
					const errorKey = `${fieldName}:${message}`;

					if (seenErrorKeys.has(errorKey)) {
						continue;
					}

					seenErrorKeys.add(errorKey);
					flowErrors.push({ fieldName: null, id: null, message });
				}
			}
		}

		return flowErrors;
	}

	/**
	 * Finds the first visible screen with a field error, checking screens in
	 * their current order.
	 *
	 * @returns  {object|null}
	 *     The screen ID and field name for the first error, or null when no
	 *     visible screen has a field error.
	 */
	function getFirstErrorScreen() {
		for (const screenId of screenIds.value) {
			// The fields registered on this screen.
			const fieldNames = screenFieldNamesById.value[screenId] ?? [];

			for (const fieldName of fieldNames) {
				if (fieldErrorsFor(fieldName).length > 0) {
					return { fieldName, screenId };
				}
			}
		}

		return null;
	}

	/**
	 * Sets the visible screen and reports the change.
	 *
	 * @param  {string}  destinationScreenId
	 *     The screen to display.
	 * @param  {object}  options
	 *     Navigation direction and reason.
	 * @param  {string}  options.direction
	 *     Whether the destination is ahead of or behind the source screen.
	 * @param  {boolean}  options.shouldEmitChange
	 *     Whether to emit `screen-change`; false during initial registration
	 *     that has no prior screen to report leaving.
	 * @param  {string}  options.reason
	 *     The screen-change reason to report.
	 */
	function navigateToScreen(
		destinationScreenId,
		{ direction = "forward", shouldEmitChange = true, reason } = {},
	) {
		// Manual or conditional navigation cancels automatic validation that
		// remains in flight.
		autoAdvanceGeneration += 1;

		if (!isNonEmptyString(destinationScreenId) || !screenIds.value.includes(destinationScreenId)) {
			return;
		}

		// The source screen is included when a change event is emitted.
		const sourceScreenId = activeScreenId.value;

		if (sourceScreenId === destinationScreenId) {
			void focusHooks.focusScreen(destinationScreenId);

			return;
		}

		focusHooks.prepareScreenChange(reason);

		activeScreenId.value = destinationScreenId;

		// The screen being left may still have a focus attempt in flight while
		// its field registers. Invalidate it before the destination renders.
		focusHooks.invalidatePendingFocus();

		if (shouldEmitChange && isNonEmptyString(sourceScreenId)) {
			emit("screen-change", {
				destinationId: destinationScreenId,
				direction,
				reason,
				sourceId: sourceScreenId,
			});
		}
	}

	/**
	 * Opens review over the active screen when review is enabled and the flow
	 * has screens.
	 */
	function navigateToReview() {
		if (!props.enableReview || haveEmptyFlow.value) {
			return;
		}

		isShowingReview.value = true;
		void focusHooks.focusScreen();
	}

	/**
	 * After final validation, navigates to the first visible screen with an
	 * error, or shows any unowned error as a flow-level error.
	 */
	async function showFinalErrors() {
		// Screen errors take priority over flow-level errors.
		const firstErrorScreen = getFirstErrorScreen();

		if (firstErrorScreen) {
			// Close review so the screen with the error can become visible.
			isShowingReview.value = false;
			flowErrorSummary.value = [];

			// The destination's position determines the reported direction.
			const destinationIndex = screenIds.value.indexOf(firstErrorScreen.screenId);

			navigateToScreen(firstErrorScreen.screenId, {
				direction: destinationIndex > activeScreenIndex.value ? "forward" : "backward",
				reason: navigationReasons.FINAL_ERROR_RECOVERY,
			});

			return;
		}

		// Errors with no visible screen are shown in the shared summary.
		const flowErrors = getFlowLevelErrors();

		if (flowErrors.length > 0) {
			await focusHooks.showFlowErrors(flowErrors);
		}
	}

	/**
	 * Moves to the previous screen, skipping validation on the current screen.
	 */
	function navigateBack() {
		// Back from review closes it and returns to the screen behind it.
		if (isShowingReview.value) {
			isShowingReview.value = false;
			flowErrorSummary.value = [];
			void focusHooks.focusScreen();

			return;
		}

		if (!canGoBack.value) {
			return;
		}

		navigateToScreen(screenIds.value[activeScreenIndex.value - 1], {
			direction: "backward",
			reason: navigationReasons.BACK,
		});

		flowErrorSummary.value = [];
	}

	/**
	 * Leaves review for a field's owning screen and focuses that field, called
	 * when a review Change button is activated.
	 *
	 * @param  {object}  selection
	 *     The field selected from the review screen.
	 * @param  {string}  selection.screenId
	 *     The screen that registered the field.
	 * @param  {string}  selection.fieldName
	 *     The field to focus once its screen is active.
	 */
	function changeAnswer({ fieldName, screenId } = {}) {
		if (
			!isNonEmptyString(screenId) ||
			!isNonEmptyString(fieldName) ||
			!screenIds.value.includes(screenId)
		) {
			return;
		}

		focusHooks.queueFieldFocus(fieldName);

		isShowingReview.value = false;

		// The active screen won't change, so the activeScreenId watcher never
		// fires for it; focus the target directly instead.
		if (screenId === activeScreenId.value) {
			focusHooks.focusPendingField(screenId);

			return;
		}

		// The destination's position determines the reported direction.
		const destinationIndex = screenIds.value.indexOf(screenId);

		// Changing activeScreenId is what triggers the activeScreenId watcher,
		// which focuses the target once the destination screen is current.
		navigateToScreen(screenId, {
			direction: destinationIndex > activeScreenIndex.value ? "forward" : "backward",
			reason: navigationReasons.REVIEW,
		});
	}

	/**
	 * Validates the visible screen before moving forward or submitting.
	 *
	 * @param  {object}  options
	 *     The reason and optional check for the latest automatic validation.
	 * @param  {string}  options.reason
	 *     The screen-change reason to report; defaults to a manual Continue.
	 * @param  {function}  options.isRequestStillCurrent
	 *     Returns whether this navigation attempt hasn't been superseded by a
	 *     newer one; defaults to always current for manual navigation.
	 */
	async function navigateForward(options = {}) {
		// Continue is the default reason for a manual forward action.
		const reason = options?.reason ?? navigationReasons.CONTINUE;
		// Manual navigation remains current unless the caller supplies a check.
		const isRequestStillCurrent = options?.isRequestStillCurrent ?? (() => true);

		if (!haveActiveScreen.value || isSubmitting.value) {
			return;
		}

		// Wait a tick for the latest field change to settle before validation.
		await nextTick();

		flowErrorSummary.value = [];

		if (isLastScreen.value) {
			await submitFinalScreen({ isRequestStillCurrent, reason });

			return;
		}

		await continueToNextScreen({ isRequestStillCurrent, reason });
	}

	/**
	 * Handles reaching the final screen: submits it, or opens review when
	 * review is enabled and not yet showing.
	 *
	 * @param  {object}  options
	 *     The current automatic-navigation check and screen-change reason.
	 * @param  {function}  options.isRequestStillCurrent
	 *     Required. Returns whether this navigation attempt hasn't been
	 *     superseded by a newer one; supplied by navigateForward().
	 * @param  {string}  options.reason
	 *     The screen-change reason to report when review validation fails.
	 */
	async function submitFinalScreen({ isRequestStillCurrent, reason }) {
		// Review already validated the final screen when it opened, so a submit
		// from review and a direct final-screen submit share the same path.
		if (isShowingReview.value || !props.enableReview) {
			await submitAndFinalise(activeScreenId.value, { isRequestStillCurrent });

			return;
		}

		// Review defers final submission: validate the final screen, then open
		// review instead of submitting.
		await validate({ focus: false });

		if (!isRequestStillCurrent()) {
			return;
		}

		// Errors without a visible owner stay in the flow-level summary.
		const flowErrors = getFlowLevelErrors();

		if (isNonEmptyArray(flowErrors)) {
			await focusHooks.showFlowErrors(flowErrors);

			return;
		}

		if (haveActiveScreenErrors.value) {
			navigateToScreen(activeScreenId.value, { reason });

			return;
		}

		markScreenComplete(activeScreenId.value);
		navigateToReview();
		resetSubmitButton();
	}

	/**
	 * Validates a non-final screen and advances once it is valid.
	 *
	 * @param  {object}  options
	 *     The current automatic-navigation check and screen-change reason.
	 * @param  {function}  options.isRequestStillCurrent
	 *     Required. Returns whether this navigation attempt hasn't been
	 *     superseded by a newer one; supplied by navigateForward().
	 * @param  {string}  options.reason
	 *     The screen-change reason to report after validation succeeds.
	 */
	async function continueToNextScreen({ isRequestStillCurrent, reason }) {
		// Validate the current screen's fields plus any root-level rule. Only
		// the active screen's fields are mounted, and form-field unregisters
		// them on unmount, so formFields and validate() see no inactive-screen
		// fields.
		await validate({ focus: false });

		if (!isRequestStillCurrent()) {
			return;
		}

		// Errors without a visible owner stay in the flow-level summary.
		const flowErrors = getFlowLevelErrors();

		if (isNonEmptyArray(flowErrors)) {
			await focusHooks.showFlowErrors(flowErrors);

			return;
		}

		if (haveActiveScreenErrors.value) {
			navigateToScreen(activeScreenId.value, { reason });

			return;
		}

		markScreenComplete(activeScreenId.value);

		navigateToScreen(screenIds.value[activeScreenIndex.value + 1], {
			direction: "forward",
			reason,
		});

		resetSubmitButton();
	}

	/**
	 * Runs final submission and marks the screen complete once it succeeds with
	 * no screen-owned or flow-level errors.
	 *
	 * @param  {string}  screenIdToComplete
	 *     The screen to mark complete after a successful submission.
	 * @param  {object}  options
	 *     The current automatic-navigation check.
	 * @param  {function}  options.isRequestStillCurrent
	 *     Required. Returns whether this navigation attempt hasn't been
	 *     superseded by a newer one; supplied by navigateForward().
	 */
	async function submitAndFinalise(screenIdToComplete, { isRequestStillCurrent }) {
		await handleFormSubmit({
			focus: false,
			scoped: false,
		});

		if (!isRequestStillCurrent()) {
			return;
		}

		await showFinalErrors();

		// Final completion requires no screen or flow-level error.
		if (!getFirstErrorScreen() && getFlowLevelErrors().length === 0) {
			markScreenComplete(screenIdToComplete);
		}
	}

	return {
		changeAnswer,
		enableAutoAdvance,
		handleUserFieldInput,
		invalidatePendingNavigation,
		navigateBack,
		navigateForward,
		navigateToScreen,
		updateFieldValueAndAutoAdvance,
	};
}
