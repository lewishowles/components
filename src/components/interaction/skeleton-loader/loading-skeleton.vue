<template>
	<div data-test="loading-skeleton">
		<alert-message
			v-if="!haveLabel"
			type="error"
			v-bind="{ live: false }"
			data-test="loading-skeleton-no-label"
		>
			<template #title>&lt;loading-skeleton&gt;</template>

			A `label` is required for accessibility purposes.
		</alert-message>

		<div v-if="haveLabel" class="sr-only" aria-live="polite">
			<slot name="label" />
		</div>

		<slot />
	</div>
</template>

<script setup>
/**
 * Present loading content and warn when its label is missing.
 */
import { computed, useSlots } from "vue";
import { isNonEmptySlot } from "@lewishowles/helpers/vue";

// Slots supply the loading content and its accessible label.
const slots = useSlots();
// Determine if we have a label. If not, show a warning to the user about
// accessibility.
const haveLabel = computed(() => isNonEmptySlot(slots.label));
</script>
