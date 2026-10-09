<script setup>
/**
 * Supply form context to a field without a wrapper component.
 */
import { provide } from "vue";

provide("form", {
	/**
	 * Accept registration without storing it.
	 */
	registerField: () => {},
});
</script>

<template>
	<form-field type="text" />
</template>
