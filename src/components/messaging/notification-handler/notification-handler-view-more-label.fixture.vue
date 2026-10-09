<template>
	<notification-handler align="start">
		<template #view-more-label>View something</template>
	</notification-handler>
</template>

<script setup>
/**
 * Provides notifications for testing the view-more label in a browser.
 */
import NotificationHandler from "./notification-handler.vue";
import { onBeforeUnmount } from "vue";
import { useNotifications } from "@/composables/use-notifications/use-notifications.js";

// The notifications supplied to this browser fixture.
const props = defineProps({
	/**
	 * The notifications shown by this browser fixture.
	 */
	notifications: {
		type: Array,
		default: () => [],
	},
});

// The notification registry populated for this fixture.
const registry = useNotifications();

registry.clear();
props.notifications.forEach((notification) => registry.add(notification));

// Clear the shared registry after this fixture is removed.
onBeforeUnmount(() => registry.clear());
</script>
