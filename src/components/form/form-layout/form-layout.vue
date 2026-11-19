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

// The classes applied to the layout root. A fieldset gets double the normal
// gap from the items either side of it, so its group stands apart from the
// fields around it.
const rootClass = computed(() =>
	cn(
		"flex flex-col",
		isCompact?.value
			? "gap-y-4 [&>*+[data-component=form-fieldset]]:mt-4 [&>[data-component=form-fieldset]+*]:mt-4"
			: "gap-y-8 [&>*+[data-component=form-fieldset]]:mt-8 [&>[data-component=form-fieldset]+*]:mt-8",
		attrs.class,
	),
);
</script>
