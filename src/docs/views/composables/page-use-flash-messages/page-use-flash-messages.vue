<template>
	<component-page>
		<template #title>useFlashMessages</template>

		<template #introduction>
			<p>
				<code>useFlashMessages</code>
				provides shared flash-message state for messages that should appear somewhere else in the
				page after an action completes.
			</p>

			<p>
				Messages are shown by
				<router-link :to="{ name: 'flash-messages' }">
					<code>flash-messages</code>
				</router-link>
				. Pass a
				<code>namespace</code>
				when the message should appear in a specific outlet, or omit it for page-level messages.
			</p>
		</template>

		<component-methods>
			<component-method id="method-send-message">
				<template #name>
					<code>sendMessage(message)</code>
				</template>

				<p>
					Add a message. The message should include
					<code>type</code>
					,
					<code>title</code>
					, and
					<code>message</code>
					. It may also include
					<code>namespace</code>
					,
					<code>showIcon</code>
					,
					<code>live</code>
					, and
					<code>titleTag</code>
					. A unique
					<code>id</code>
					is added when the message is stored.
				</p>
			</component-method>

			<component-method id="method-get-messages">
				<template #name>
					<code>getMessages(namespace?)</code>
				</template>

				<p>
					Get messages for a namespace. When no namespace is provided, only messages without a
					namespace are returned.
				</p>
			</component-method>

			<component-method id="method-clear-message">
				<template #name>
					<code>clearMessage(id)</code>
				</template>

				<p>
					Clear one stored message by its ID, using the ID from a message returned by
					<code>getMessages</code>
					. The namespace is ignored, and clearing an ID that is no longer stored does nothing.
				</p>
			</component-method>

			<component-method id="method-clear-messages">
				<template #name>
					<code>clearMessages(namespace?)</code>
				</template>

				<p>
					Clear messages for a namespace. When no namespace is provided, only messages without a
					namespace are cleared.
				</p>
			</component-method>

			<component-method id="method-clear-all-messages">
				<template #name>
					<code>_clearMessages()</code>
				</template>

				<p>
					Remove every flash message. Intended for internal and testing use only; it clears messages
					requested by any component.
				</p>
			</component-method>
		</component-methods>

		<component-tab v-bind="{ id: 'tab-examples', icon: 'icon-code' }">
			<template #title>Examples</template>

			<code-block :code="flashMessagesExample" />
		</component-tab>
	</component-page>
</template>

<script setup>
/**
 * Shows how to display messages through the shared composable.
 */

// The example showing flash messages in a component.
const flashMessagesExample = `<template>
	<button type="button" @click="saveProfile">Save profile</button>
	<flash-messages v-bind="{ namespace }" />
</template>

<script setup>
import { useFlashMessages } from "@lewishowles/components/composables";

const namespace = "profile-form";
const { sendMessage } = useFlashMessages();

function saveProfile() {
	sendMessage({
		namespace,
		type: "success",
		title: "Profile saved",
		message: "Your profile changes have been saved.",
	});
}
\x3c/script>`;
</script>
