<template>
	<component-page>
		<template #title>Modal controller</template>

		<template #introduction>
			<p>
				<code>modal-controller</code>
				displays existing modals created using
				<code>useModalDialog</code>
				. The most recently added modal is displayed, falling back to previous modals (if they
				exist) once that is closed.
			</p>

			<p>
				This component teleports its content to the
				<code>body</code>
				, and should be placed once, centrally, such as in
				<code>App.vue</code>
				.
			</p>

			<p>
				Pass a modal component to
				<code>openModal</code>
				from
				<code>useModalDialog</code>
				to display it. Use
				<code>closeTopModal</code>
				from the same composable to close the top-most modal.
			</p>

			<p>
				Each component opened via
				<code>openModal</code>
				must be fully self-contained: it renders its own
				<a href="/messaging/modal-dialog"><code>modal-dialog</code></a>
				, and calls the
				<code>onClose</code>
				prop it receives after its dialog finishes closing.
				<code>inert</code>
				doesn't need declaring or forwarding yourself, it falls through automatically as long as
				your component doesn't declare it as one of its own props.
			</p>
		</template>

		<component-playgrounds>
			<playground-modal-controller />
		</component-playgrounds>
	</component-page>
</template>

<script setup>
/**
 * Documents the stack of modals opened by a composable.
 */
import PlaygroundModalController from "./fragments/playground-modal-controller.vue";
</script>
