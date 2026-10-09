<template>
	<Teleport to="body">
		<component
			v-for="modal in modals"
			:key="modal.id"
			:is="modal.component"
			v-bind="{
				...modal.props,
				onClose: () => closeModal(modal),
				inert: modal.id !== currentModal?.id,
			}"
		/>
	</Teleport>
</template>

<script setup>
/**
 * Display modals defined programmatically with `use-modal-dialog`. Each pushed
 * component must be self-contained: it renders its own `modal-dialog`, forwards
 * `inert`, and calls `onClose` when its dialog closes through the built-in
 * close button, Escape, or its confirm or cancel actions.
 *
 * All modals in the stack stay in the DOM, which preserves focus context when a
 * stacked modal closes. Every modal except the top one receives `inert`, which
 * hides it and stops interaction until it is on top again.
 */
import { computed } from "vue";
import { isFunction } from "@lewishowles/helpers/general";
import { isNonEmptyArray, lastDefined } from "@lewishowles/helpers/array";
import { useModalDialog } from "@/composables/use-modal-dialog/use-modal-dialog";

// The modal stack and close action used by this controller.
const { closeModal: closeModalById, modals } = useModalDialog();

// The topmost modal: the one the user is currently interacting with.
const currentModal = computed(() => {
	if (!isNonEmptyArray(modals.value)) {
		return null;
	}

	return lastDefined(modals.value);
});

/**
 * Close a modal: runs any onClose the caller supplied to openModal, then
 * removes that entry from the stack, so a caller can react to a modal closing
 * for any reason without needing to manage the stack themselves.
 *
 * @param  {object}  modal
 *     The modal stack entry to close.
 */
function closeModal(modal) {
	if (isFunction(modal.props?.onClose)) {
		modal.props.onClose();
	}

	closeModalById(modal.id);
}
</script>
