<template>
	<loading-skeleton>
		<loading-skeleton-indicator style="height: 1rem" />

		<template v-if="showLabel" #label>Loading user data</template>
	</loading-skeleton>
</template>

<script setup>
/**
 * Provide the slot combinations used to test the loading skeleton.
 */
defineProps({
	/**
	 * Whether to include a label slot.
	 */
	showLabel: {
		type: Boolean,
		default: false,
	},
});
</script>
