<script setup>
/**
 * Exposes the dialog's open and close methods through buttons so browser tests
 * can check its state and focus changes.
 */
import { useTemplateRef } from "vue";
import { callComponentMethod } from "@lewishowles/helpers/vue";

import ModalDialog from "./modal-dialog.vue";

// The dialog instance controlled by this fixture.
const dialogComponent = useTemplateRef("dialogComponent");

/**
 * Open the dialog through its public method for browser tests.
 */
function openDialog() {
	callComponentMethod(dialogComponent.value, "open");
}

/**
 * Close the dialog through its public method for browser tests.
 */
function closeDialog() {
	callComponentMethod(dialogComponent.value, "close");
}
</script>

<template>
	<div>
		<ui-button data-test="modal-dialog-interaction-test-open" @click="openDialog">
			Open dialog
		</ui-button>

		<modal-dialog ref="dialogComponent" :initially-open="false">
			<template #title>Confirm action</template>

			<ui-button data-test="modal-dialog-interaction-test-confirm">Confirm</ui-button>

			<ui-button data-test="modal-dialog-interaction-test-close" @click="closeDialog">
				Close
			</ui-button>
		</modal-dialog>
	</div>
</template>
