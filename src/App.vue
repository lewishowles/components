<template>
	<modal-controller />

	<app-layout>
		<router-view />
	</app-layout>
</template>

<script setup>
/**
 * The docs app uses the shared layout around every route.
 */
import AppLayout from "@/layout/app-layout/app-layout.vue";
</script>
