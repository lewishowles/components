<template>
	<div class="*:animate-fade-in *:stagger docs-page-introduction flex flex-col gap-4">
		<h1 class="heading-1 mb-2">
			<slot name="title" />
		</h1>

		<slot name="introduction" />
	</div>

	<tab-group class="mt-10">
		<template #label>Component documentation sections</template>

		<slot />
	</tab-group>
</template>

<script setup>
/**
 * Arranges a component reference page and updates its page title.
 */
import { computed, useSlots, watchEffect } from "vue";
import { getSlotText } from "@lewishowles/helpers/vue";
import useTitle from "@/docs/composables/use-title/use-title";

// The slots supplied to this documentation fragment.
const slots = useSlots();
// The page title setter shared by the docs app.
const { setTitle } = useTitle();
// The title of our page. We read this from the slot so that the pages
// themselves don't have to do anything clever, and the page title will update
// automatically.
const titleText = computed(() => getSlotText(slots["title"]));

// Update the document title when the page's title slot changes.
watchEffect(() => {
	setTitle(titleText.value);
});
</script>
