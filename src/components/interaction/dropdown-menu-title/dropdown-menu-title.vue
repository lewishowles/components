<template>
	<component :is="headingLevel" class="text-content-strong my-2 px-4 font-semibold">
		<slot />
	</component>
</template>

<script setup>
/**
 * Give a dropdown menu a heading at the requested level.
 */
defineProps({
	/**
	 * The heading level to use for the dropdown menu title.
	 */
	headingLevel: {
		type: String,
		default: "h4",
	},
});
</script>
