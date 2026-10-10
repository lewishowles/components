<template>
	<prop-title v-bind="{ id }">
		<template #title>
			<slot name="title" />
		</template>

		<template #type>
			<slot name="type" />
		</template>

		<template #default-value>
			<slot name="default-value" />
		</template>
	</prop-title>

	<slot />
</template>

<script setup>
/**
 * Registers a linkable section within a reference tab.
 */
import { computed, inject, useSlots } from "vue";
import { getSlotText } from "@lewishowles/helpers/vue";

import PropTitle from "@/docs/views/fragments/component-page/fragments/prop-title/prop-title.vue";

// The ID that links to this section.
const props = defineProps({
	/**
	 * The ID of this section, allow it to be linked to.
	 */
	id: {
		type: String,
		default: null,
	},
});

// Registers this section with the parent tab's navigation.
const { registerSection } = inject("component-tab");
// The slots supplied to this documentation fragment.
const slots = useSlots();
// The text contained in our title slot.
const titleText = computed(() => getSlotText(slots.title));

registerSection({ id: props.id, title: titleText.value });
</script>
