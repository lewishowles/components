<template>
	<div>
		<form-flow v-model="modelValue">
			<form-screen v-if="showScreens" id="account">
				<form-field name="email">Email address</form-field>
			</form-screen>
		</form-flow>

		<button type="button" data-test="remove-form-flow-screens" @click="showScreens = false">
			Remove screens
		</button>
	</div>
</template>

<script setup>
/**
 * Provides a removable screen for the form-flow empty-state browser test.
 */
import { ref } from "vue";

// The prefilled email answer for the screen.
const modelValue = ref({ email: "person@example.com" });
// The screen remains visible until the test removes it.
const showScreens = ref(true);
</script>
