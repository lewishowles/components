<template>
	<notification-handler align="start">
		<template #notification-warning-template="{ notification, markNotificationRead }">
			<span>{{ notification.message }}</span>
			<button
				type="button"
				data-test="notification-warning-custom-mark-read"
				@click="markNotificationRead"
			>
				Mark as read
			</button>
		</template>
	</notification-handler>
</template>

<script setup>
/**
 * Provides a warning notification with a custom read action for browser tests.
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
