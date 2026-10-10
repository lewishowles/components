<template>
	<li>
		<span class="text-grey-500 font-semibold dark:text-white/60">
			<slot name="title" />
		</span>

		<div class="from-grey-200 mt-3 mb-2 h-px w-full bg-linear-to-r dark:from-white/20" />

		<ol>
			<slot />
		</ol>
	</li>
</template>

<script setup>
/**
 * A docs menu section shares its title with the links it contains.
 */
import { computed, provide, useSlots } from "vue";
import { getSlotText } from "@lewishowles/helpers/vue";

// Read the section title from its named slot.
const slots = useSlots();
// The section title is shared with child menu links.
const titleText = computed(() => getSlotText(slots["title"]));

provide("app-menu-section", {
	sectionTitle: titleText,
});
</script>
