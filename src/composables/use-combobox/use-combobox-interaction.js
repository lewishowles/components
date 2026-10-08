import { computed, useTemplateRef, watch } from "vue";
import { onClickOutside } from "@vueuse/core";
import { useFloatingPosition } from "@/composables/use-floating-position/use-floating-position.js";
import { useCombobox } from "./use-combobox.js";

/**
 * Share keyboard navigation, result positioning, and dismissal between
 * combo-box and form-combo-box. The results are dismissed on a click outside
 * the component or when focus leaves it. Each component decides what dismissal
 * does to its query.
 *
 * The caller's template must use refs `container` (root), `input` (input
 * component), and `dropdown` (results list).
 *
 * @param  {object}  options
 *     The listbox IDs, position settings, and dismissal callbacks.
 * @param  {string}  options.listboxId
 *     The listbox's ID. The caller builds its option IDs from it.
 * @param  {object}  options.optionIds
 *     A ref holding the option IDs in display order, for keyboard navigation.
 * @param  {Function}  options.onSelect
 *     Receives the ID of the option the user chooses.
 * @param  {Function}  options.positionAgainst
 *     Receives the root element and returns the element to position the results
 *     against, which can be the root itself.
 * @param  {object}  options.placement
 *     A ref holding the preferred side for the results.
 * @param  {object}  options.align
 *     A ref holding the preferred alignment for the results.
 * @param  {Function}  options.onDismiss
 *     Runs when the user clicks outside the component or moves focus out of it.
 *
 * @returns  {object}
 *     The combobox state, ARIA attributes, and handlers, the template refs, and
 *     the result positioning state, including the trigger element the results
 *     are positioned against.
 */
export function useComboboxInteraction({
	listboxId,
	optionIds,
	onSelect,
	positionAgainst,
	placement,
	align,
	onDismiss,
}) {
	// The root element, used to tell clicks and focus outside the component
	// from those inside it.
	const containerElement = useTemplateRef("container");
	// The input component, so the caller can move focus to it.
	const inputComponent = useTemplateRef("input");
	// The results list, measured and positioned when it opens.
	const dropdownElement = useTemplateRef("dropdown");
	// The element the results are positioned against.
	const triggerElement = computed(() => positionAgainst(containerElement.value));

	// The listbox state and handlers shared by both combobox components.
	const {
		activeId,
		close: closeResults,
		handleKeydown,
		inputAttributes,
		isOpen,
		listboxAttributes,
		open: openResults,
		selectOption,
	} = useCombobox({ listboxId, options: optionIds, onSelect });

	// The floating results position and its open and close handlers.
	const {
		computedAlign,
		computedPlacement,
		handleClose: handleFloatingClose,
		handleOpen: handleFloatingOpen,
		isPositioning,
		placementClasses,
		positioningTick,
	} = useFloatingPosition({
		triggerElement,
		panelElement: dropdownElement,
		initialPlacement: placement,
		initialAlign: align,
	});

	// Measure and position the results whenever they open, and remove the
	// positioning listeners again when they close.
	watch(isOpen, async (currentlyOpen) => {
		if (currentlyOpen) {
			await handleFloatingOpen();

			// The results can close while they are still being measured. Stop
			// positioning them again, or the listeners added on open would stay
			// attached to a closed list.
			if (!isOpen.value) {
				handleFloatingClose();
			}

			return;
		}

		handleFloatingClose();
	});

	// Outside clicks dismiss the results through the caller's handler.
	onClickOutside(containerElement, onDismiss);

	/**
	 * Dismiss the results when focus leaves the component. Focus moving to
	 * another element inside the component (should one ever exist) keeps them
	 * open.
	 *
	 * @param  {FocusEvent}  event
	 *     The focusout event, whose relatedTarget is where focus is going.
	 */
	function handleFocusout(event) {
		if (containerElement.value?.contains(event.relatedTarget)) {
			return;
		}

		onDismiss();
	}

	return {
		activeId,
		closeResults,
		computedAlign,
		computedPlacement,
		containerElement,
		handleFocusout,
		handleKeydown,
		inputAttributes,
		inputComponent,
		isOpen,
		isPositioning,
		listboxAttributes,
		openResults,
		placementClasses,
		positioningTick,
		selectOption,
		triggerElement,
	};
}
