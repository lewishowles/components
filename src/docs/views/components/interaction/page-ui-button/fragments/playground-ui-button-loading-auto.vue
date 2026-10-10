<template>
	<component-playground
		v-bind="{ copy: template }"
		id="playground-ui-button-loading-auto"
		v-model="textSlots"
	>
		<template #title>{{ example.label }}</template>

		<template #introduction>
			<p>{{ example.summary }}</p>
		</template>

		<div class="flex items-center gap-4">
			<ui-button v-bind="componentProps" @click="simulateSave">
				{{ textSlots.default?.value }}
			</ui-button>

			<span v-show="processing">Saving…</span>
			<span v-show="saveComplete">Saved!</span>
		</div>
	</component-playground>
</template>

<script setup>
/**
 * Shows automatic loading while a click handler promise is pending.
 */
import { ref } from "vue";
import { uiButtonMetadata } from "@/components/interaction/ui-button/ui-button.metadata.js";
import { useComponentPlayground } from "@/docs/views/components/composables/use-component-playground/use-component-playground";

// A processing flag to demonstrate when our async function is invoked.
const processing = ref(false);
// Show that the sample save operation has finished.
const saveComplete = ref(false);

// Reuse the selected metadata example in this playground.
const { componentProps, example, template, textSlots } = useComponentPlayground(
	uiButtonMetadata,
	"loading-auto",
);

/**
 * Simulate a save so the button can show its automatic loading state.
 */
async function simulateSave() {
	processing.value = true;
	saveComplete.value = false;

	await new Promise((resolve) => setTimeout(resolve, 2000));

	processing.value = false;
	saveComplete.value = true;
}
</script>
