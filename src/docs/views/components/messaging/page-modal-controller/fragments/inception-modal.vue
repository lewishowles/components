<template>
	<modal-dialog @dialog:close="onClose?.()">
		<template #title>#{{ modalId }}</template>

		<div class="flex flex-col gap-4">
			<p>
				Multiple copies of this modal dialog can be opened to display the last-in first-out system.
			</p>

			<form-field type="text">
				Text input

				<template #help>
					The text in this input should persist when further modals are closed.
				</template>
			</form-field>

			<ui-button class="button--primary self-start" @click="displayModal">Open another</ui-button>
		</div>
	</modal-dialog>
</template>

<script setup>
/**
 * Shows how nested modals close in last-in first-out order.
 */
import InceptionModal from "./inception-modal.vue";
import { useModalDialog } from "@/composables/use-modal-dialog/use-modal-dialog";

// The modal's ID and the close callback from modal-controller.
const props = defineProps({
	/**
	 * The ID of this modal, allowing multiple copies of the same modal to show
	 * a different ID to differentiate them.
	 */
	modalId: {
		type: Number,
		default: 1,
	},

	/**
	 * Called when this modal should close, provided by modal-controller.
	 */
	onClose: {
		type: Function,
		default: null,
	},
});

// Open the dialog used in this example.
const { openModal } = useModalDialog();

// Give each nested modal a distinct identifier.
let localModalId = props.modalId;

/**
 * Open another modal with an identifier distinct from this one.
 */
function displayModal() {
	localModalId++;

	openModal(InceptionModal, { modalId: localModalId });
}
</script>
