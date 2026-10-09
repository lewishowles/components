<script setup>
/**
 * Provides a dialog title with a supplied ID for browser tests.
 */
import { provide } from "vue";

provide("modal-dialog-title-id", "custom-title-id");
</script>

<template>
	<modal-dialog-title>Confirm action</modal-dialog-title>
</template>
