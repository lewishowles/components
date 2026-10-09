<template>
	<div :class="rootClass" data-component="form-layout" data-test="form-layout">
		<slot />
	</div>
</template>

<script setup>
/**
 * Space form fields in a vertical layout.
 */
import { computed, inject, useAttrs } from "vue";
import { cn } from "@/utilities/cn.js";

defineOptions({ inheritAttrs: false });

// The attributes forwarded to the component root.
const attrs = useAttrs();
// Whether the parent form requests compact spacing.
const { isCompact } = inject("form", {});

// The classes applied to the layout root.
const rootClass = computed(() =>
	cn("flex flex-col", isCompact?.value ? "gap-y-4" : "gap-y-8", attrs.class),
);
</script>
