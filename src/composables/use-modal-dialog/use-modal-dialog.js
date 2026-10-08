import { lastDefined } from "@lewishowles/helpers/array";
import { markRaw, readonly, ref } from "vue";

// The shared stack of modal requests, with the latest request on top.
const modals = ref([]);

// The last modal ID handed out, unique across composable calls.
let modalId = 0;

/**
 * `useModalDialog` allows for components to request a modal dialog be
 * displayed. The display of these dialogs should be controlled by
 * `modal-controller`, which will display the most recently requested dialog.
 *
 * @returns  {object}
 *     Methods to manage the shared modal stack and a read-only view of it.
 */
export function useModalDialog() {
	/**
	 * Add a modal to the stack, to be displayed by `modal-dialog-controller`.
	 *
	 * @param  {object}  component
	 *     A reference to the component to be displayed as the content of the
	 *     modal dialog.
	 * @param  {object}  props
	 *     Any props to pass to the component used in this dialog.
	 */
	function openModal(component, props = {}) {
		if (!component) {
			return;
		}

		modals.value.push({ id: ++modalId, component: markRaw(component), props });
	}

	/**
	 * Close the most recently shown modal dialog by removing it from the modals
	 * array, meaning it will no longer be displayed.
	 */
	function closeTopModal() {
		// The latest modal request, if any.
		const topModal = lastDefined(modals.value);

		closeModal(topModal?.id);
	}

	/**
	 * Close the modal with the supplied ID by removing it from the stack.
	 *
	 * @param  {number}  id
	 *     The ID of the modal to close.
	 */
	function closeModal(id) {
		// The position of the modal entry to remove.
		const modalIndex = modals.value.findIndex((modal) => modal.id === id);

		if (modalIndex === -1) {
			return;
		}

		modals.value.splice(modalIndex, 1);
	}

	/**
	 * Remove all modals. Should not really be used unless absolutely necessary
	 * as it will remove any modal created, even from other components.
	 */
	function _clearModals() {
		modals.value = [];
	}

	return {
		modals: readonly(modals),
		openModal,
		closeModal,
		closeTopModal,
		_clearModals,
	};
}
