<template>
	<component-playground
		v-bind="{ copy: compactFormSource, componentModel }"
		id="playground-compact-form-wrapper"
	>
		<template #title>Compact form</template>

		<CompactForm v-model="componentModel" />
	</component-playground>
</template>

<script setup>
/**
 * Shows the compact layout of a form wrapper.
 */
import { ref } from "vue";
import CompactForm from "@/components/form/form-wrapper/examples/compact-form.vue";
import compactFormSource from "@/components/form/form-wrapper/examples/compact-form.vue?raw";

// Holds the compact form values so the playground can show them as they change.
const componentModel = ref(null);
</script>
