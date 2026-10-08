<script setup>
/**
 * Provides a flash message shown through a custom slot for component tests.
 */
import { useFlashMessages } from "@/composables";

// The action used to populate the fixture with messages.
const { sendMessage } = useFlashMessages();

// Send a global message before render so the custom slot receives it.
sendMessage({ type: "success", title: "Alert approved", message: "The alert has been approved." });
</script>

<template>
	<flash-messages>
		<template #default="{ message }">
			<p data-test="custom-flash-message">{{ message.title }}: {{ message.message }}</p>
		</template>
	</flash-messages>
</template>
