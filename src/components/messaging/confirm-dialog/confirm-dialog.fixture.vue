<script setup>
/**
 * Lets browser tests check the confirm action without passing a function across
 * the Playwright CT mount boundary. The page shows whether the action ran; the
 * dialog test ID shows whether it closed.
 */
import { ref } from "vue";

// Whether the confirmation action has run.
const confirmed = ref(false);

/**
 * Record that the confirmation action was selected.
 */
function handleConfirm() {
	confirmed.value = true;
}
</script>

<template>
	<div>
		<p v-if="confirmed" data-test="confirm-dialog-fixture-confirmed">Confirmed</p>

		<confirm-dialog v-bind="{ onConfirm: handleConfirm }">
			<template #title>Delete this vehicle?</template>

			<p>Are you sure you want to delete this vehicle?</p>
		</confirm-dialog>
	</div>
</template>
