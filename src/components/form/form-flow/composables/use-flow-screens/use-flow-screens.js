import { computed, ref, unref } from "vue";
import { isNonEmptyString } from "@lewishowles/helpers/string";
import { navigationReasons } from "@/components/form/form-flow/composables/navigation-reasons.js";

/**
 * Tracks form-flow's screens: which are on show and in what order, which fields
 * belong to each, which are complete, and where the user is in the flow. The
 * form flow owns navigation and the form itself, and passes in the functions
 * this composable needs from both.
 *
 * @param  {object}  options
 *     The current flow state and operations.
 * @param  {object}  options.formHost
 *     The form's field registration and error operations.
 * @param  {object}  options.navigation
 *     The actions that move to a screen or cancel pending navigation. Each one
 *     looks up navigation when called, because navigation is created after the
 *     screen list.
 * @param  {object}  options.state
 *     The form flow's `activeScreenId` and `isShowingReview` refs. When the
 *     active screen disappears, the list moves to a neighbouring screen or, if
 *     none remain, clears the active screen and closes review.
 *
 * @returns  {object}
 *     The screen list, the screen details, the derived position and progress
 *     values form-flow renders from, and the functions that register and remove
 *     screens and fields, check which screen is active or complete, and mark a
 *     screen complete.
 */
export default function useFlowScreens({ formHost, navigation, state }) {
	// Shared flow state identifies the active screen and review view.
	const { activeScreenId, isShowingReview } = state;
	// The form host owns field registration and error lookup.
	const { fieldErrorsFor, registerField, unregisterField } = formHost;
	// Navigation changes screens and cancels pending focus or validation.
	const { invalidatePendingNavigation, navigateToScreen } = navigation;
	// The IDs of the visible screens, in slot order. A conditional screen that
	// returns goes back to its original place.
	const screenIds = ref([]);
	// The details of every registered screen, keyed by ID. A removed screen
	// keeps its slot order, completion, and answers so they return with it.
	const screens = ref({});
	// The active screen's position, or -1 when no screen is active.
	const activeScreenIndex = computed(() => screenIds.value.indexOf(activeScreenId.value));
	// Whether the flow has no screen left to display.
	const haveEmptyFlow = computed(() => screenIds.value.length === 0);
	// Whether a screen is available to render.
	const haveActiveScreen = computed(() => !haveEmptyFlow.value && activeScreenIndex.value >= 0);
	// The label for the screen currently shown in the default progress display.
	const activeScreenProgressLabel = computed(() => getScreenProgress(activeScreenId.value).label);

	// Screen labels and completion state for a custom progress display.
	const progressSlotProps = computed(() => ({
		current: getScreenProgress(activeScreenId.value),
		completed: screenIds.value
			.filter((screenId) => screens.value[screenId]?.completed)
			.map((screenId) => getScreenProgress(screenId)),
		remaining: screenIds.value
			.slice(activeScreenIndex.value + 1)
			.map((screenId) => getScreenProgress(screenId)),
	}));

	// Whether the current screen is the last registered screen.
	const isLastScreen = computed(
		() => haveActiveScreen.value && activeScreenIndex.value === screenIds.value.length - 1,
	);

	// Whether the Back action can move to an earlier screen.
	const canGoBack = computed(() => isShowingReview.value || activeScreenIndex.value > 0);

	// The names of the fields on each screen on show, keyed by screen ID.
	const screenFieldNamesById = computed(() => {
		// The field names for each visible screen, keyed by screen ID.
		const namesByScreen = {};

		for (const screenId of screenIds.value) {
			// A screen can have no registered fields yet.
			const fieldNames = screens.value[screenId]?.fields;

			if (fieldNames) {
				namesByScreen[screenId] = [...fieldNames];
				continue;
			}

			namesByScreen[screenId] = [];
		}

		return namesByScreen;
	});

	// The names of the fields on every visible screen, in screen order, without
	// duplicates.
	const screenFieldNames = computed(() => [
		...new Set(Object.values(screenFieldNamesById.value).flat()),
	]);

	// Whether the active screen has a field error after validation.
	const haveActiveScreenErrors = computed(() =>
		(screenFieldNamesById.value[activeScreenId.value] ?? []).some(
			(fieldName) => fieldErrorsFor(fieldName).length > 0,
		),
	);

	/**
	 * Returns a screen's ID and label for progress displays. A screen without a
	 * label uses its ID instead.
	 *
	 * @param  {string}  screenId
	 *     The screen ID.
	 *
	 * @returns  {object}
	 *     The screen ID and its plain-text label.
	 */
	function getScreenProgress(screenId) {
		// A screen without a label falls back to its ID.
		const screenLabel = unref(screens.value[screenId]?.label);

		return {
			id: screenId,
			label: screenLabel || screenId,
		};
	}

	/**
	 * Registers a screen wherever it appears in the default slot.
	 *
	 * @param  {object}  screen
	 *     The screen's registration details from form-screen.
	 * @param  {string}  screen.id
	 *     The screen ID.
	 * @param  {ComputedRef<string | undefined>}  screen.label
	 *     The concise label used by progress displays and answer summaries.
	 * @param  {ComputedRef<string | undefined>}  screen.autoAdvance
	 *     The field name that triggers automatic progression on a direct user
	 *     change.
	 * @param  {ComputedRef<string | undefined>}  screen.autoFocus
	 *     The field name to focus on entry.
	 * @param  {object}  screen.element
	 *     The screen root ref used to find its title after it renders.
	 */
	function registerScreen({ autoAdvance, autoFocus, element, id: screenId, label } = {}) {
		if (!isNonEmptyString(screenId) || screenIds.value.includes(screenId)) {
			return;
		}

		if (!screens.value[screenId]) {
			screens.value[screenId] = {
				slotOrder: Object.values(screens.value).length,
				completed: false,
			};
		}

		// The screen's record, new or kept from an earlier registration.
		const screen = screens.value[screenId];

		screen.answerFields ??= {};
		screen.fields ??= [];

		screen.label = label;
		screen.autoAdvance = autoAdvance;
		screen.autoFocus = autoFocus;
		screen.element = element;

		// A returning conditional screen takes back its original slot position.
		const insertionIndex = screenIds.value.findIndex(
			(registeredScreenId) => screens.value[registeredScreenId]?.slotOrder > screen.slotOrder,
		);

		screenIds.value.splice(
			insertionIndex === -1 ? screenIds.value.length : insertionIndex,
			0,
			screenId,
		);

		if (!isNonEmptyString(activeScreenId.value)) {
			navigateToScreen(screenId, {
				direction: "forward",
				reason: navigationReasons.INITIAL_RENDER,
				shouldEmitChange: false,
			});
		}
	}

	/**
	 * Removes a screen, preserves its slot order for later reappearance, and
	 * chooses the nearest remaining screen if the removed screen was active.
	 *
	 * @param  {string}  screenId
	 *     The screen ID.
	 */
	function unregisterScreen(screenId) {
		// The index determines the nearest remaining screen after removal.
		const screenIndex = screenIds.value.indexOf(screenId);

		if (screenIndex === -1) {
			return;
		}

		// Only an active screen needs a replacement destination.
		const wasActive = isCurrentScreen(screenId);

		screenIds.value.splice(screenIndex, 1);

		// The saved screen retains answers if the conditional screen returns.
		const screen = screens.value[screenId];

		if (screen) {
			// Keep completion, answers, and slot order for a returning screen.
			screens.value[screenId] = {
				answerFields: screen.answerFields,
				completed: screen.completed,
				fields: screen.fields,
				slotOrder: screen.slotOrder,
			};
		}

		if (!wasActive) {
			return;
		}

		// A screen can disappear while its answers are showing in the review
		// screen; use a neighbouring screen or close review if none remain.
		if (isShowingReview.value) {
			// The next screen takes precedence over the previous screen.
			const destinationScreenId =
				screenIds.value[screenIndex] ?? screenIds.value[screenIndex - 1] ?? null;

			if (destinationScreenId) {
				activeScreenId.value = destinationScreenId;
			} else {
				isShowingReview.value = false;
				activeScreenId.value = null;
			}

			return;
		}

		// Fall back to the screen sharing the index this screen had (the next
		// screen), or the previous screen.
		const destinationScreenId =
			screenIds.value[screenIndex] ?? screenIds.value[screenIndex - 1] ?? null;

		if (destinationScreenId) {
			navigateToScreen(destinationScreenId, {
				direction: screenIndex < screenIds.value.length ? "forward" : "backward",
				reason: navigationReasons.CONDITIONAL_RECOVERY,
			});
		} else {
			// Stop the removed screen's async work from moving focus or
			// navigating when it finishes. Clear the active ID so a later
			// screen becomes the first screen.
			invalidatePendingNavigation();

			activeScreenId.value = null;
		}
	}

	/**
	 * Checks whether a screen is currently active.
	 *
	 * @param  {string}  screenId
	 *     The screen ID registered with the flow.
	 *
	 * @returns  {boolean}
	 *     Whether the screen should render its content.
	 */
	function isCurrentScreen(screenId) {
		return activeScreenId.value === screenId;
	}

	/**
	 * Checks whether a screen passed validation when moving forward.
	 *
	 * @param  {string}  screenId
	 *     The screen ID registered with the flow.
	 *
	 * @returns  {boolean}
	 *     Whether the screen is complete.
	 */
	function isScreenComplete(screenId) {
		return Boolean(screens.value[screenId]?.completed);
	}

	/**
	 * Marks a screen complete after it passes validation when moving forward.
	 *
	 * @param  {string}  screenId
	 *     The screen ID registered with the flow.
	 */
	function markScreenComplete(screenId) {
		if (!screenIds.value.includes(screenId) || isScreenComplete(screenId)) {
			return;
		}

		screens.value[screenId].completed = true;
	}

	/**
	 * Registers a field with the form and records which screen owns it, so
	 * final validation can route an error back to its screen even after the
	 * field's own component unmounts.
	 *
	 * @param  {object}  field
	 *     The field registration supplied by form-field.
	 * @param  {string}  field.name
	 *     The field name, used to record which screen the field is on.
	 * @param  {string | function}  field.label
	 *     The field's label text, or a function that returns it. Read it while
	 *     rendering, since form-field builds it from its default slot.
	 * @param  {ComputedRef<unknown>}  field.displayValue
	 *     The display value available for answer summaries, or undefined when
	 *     omitted.
	 * @param  {function}  field.answerSummary
	 *     The field's custom renderer for its answer in a summary, if provided.
	 *
	 * @returns  {unknown}
	 *     Whatever the form returns for the registration, unchanged.
	 */
	function registerFlowField(field) {
		// The form host owns the underlying field registration.
		const registration = registerField(field);

		if (!isNonEmptyString(activeScreenId.value) || !isNonEmptyString(field.name)) {
			return registration;
		}

		// The fields already registered on the active screen.
		const fieldNames = screens.value[activeScreenId.value]?.fields ?? [];

		if (!fieldNames.includes(field.name)) {
			fieldNames.push(field.name);
		}

		screens.value[activeScreenId.value].fields = fieldNames;

		screens.value[activeScreenId.value].answerFields[field.name] = {
			answerSummary: field.answerSummary,
			displayValue: field.displayValue,
			label: field.label,
		};

		return registration;
	}

	/**
	 * Unregisters a field from the form and updates its screen. A field that
	 * disappears from the active screen was renamed or conditionally hidden, so
	 * it is removed from that screen. A field on a screen the user has left
	 * keeps its last value, so the review can still show the answer after the
	 * field unmounts.
	 *
	 * @param  {string}  fieldName
	 *     The name of the field being unregistered.
	 */
	function unregisterFlowField(fieldName) {
		// The visible screen that registered this field.
		const ownerScreenId = screenIds.value.find((candidate) =>
			screens.value[candidate]?.fields?.includes(fieldName),
		);

		if (isNonEmptyString(ownerScreenId)) {
			// The owning screen's details, which hold the field's answer.
			const screen = screens.value[ownerScreenId];

			// A field leaving the active screen was conditionally hidden, so we
			// remove it entirely.
			if (ownerScreenId === activeScreenId.value) {
				screen.fields = screen.fields.filter((name) => name !== fieldName);

				delete screen.answerFields[fieldName];
			} else {
				// A field leaving an inactive screen keeps its last answer for
				// review.
				const answerField = screen.answerFields?.[fieldName];

				if (answerField) {
					screen.answerFields[fieldName] = {
						answerSummary: answerField.answerSummary,
						displayValue: unref(answerField.displayValue),
						label: answerField.label,
					};
				}
			}
		}

		unregisterField(fieldName);
	}

	return {
		activeScreenIndex,
		activeScreenProgressLabel,
		canGoBack,
		haveActiveScreen,
		haveActiveScreenErrors,
		haveEmptyFlow,
		isCurrentScreen,
		isLastScreen,
		isScreenComplete,
		markScreenComplete,
		progressSlotProps,
		registerFlowField,
		registerScreen,
		screenFieldNames,
		screenFieldNamesById,
		screenIds,
		screens,
		unregisterFlowField,
		unregisterScreen,
	};
}
