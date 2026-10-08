<script setup>
/**
 * Provides flash message states for component tests.
 */
import { useFlashMessages } from "@/composables";

// The options supplied to this fixture.
const props = defineProps({
	/**
	 * The namespace used to filter the messages shown by flash-messages.
	 */
	namespace: String,
});

// The action used to populate the fixture with messages.
const { sendMessage } = useFlashMessages();

// Send both a global and a namespaced message before render so flash-messages
// picks up the correct set based on its namespace prop.
sendMessage({ type: "success", title: "Alert approved", message: "The alert has been approved." });

sendMessage({
	namespace: "user-alert",
	type: "success",
	title: "Alert approved",
	message: "The alert has been approved.",
});
</script>

<template>
	<flash-messages v-bind="{ namespace: props.namespace }" />
</template>
