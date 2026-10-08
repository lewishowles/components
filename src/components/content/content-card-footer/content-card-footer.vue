<template>
	<div
		:class="
			cn(
				'border-border bg-surface flex items-center gap-4 border px-[1em] py-[0.75em] not-first:border-t-0 first:rounded-t-xl last:rounded-b-xl',
				attributes.class,
			)
		"
		v-bind="attrsWithoutClass"
		data-component="content-card-footer"
		data-part="footer"
		data-test="content-card-footer"
	>
		<slot />
	</div>
</template>

<script setup>
/**
 * Shows the footer content of a content card.
 */
import { cn } from "@/utilities/cn.js";
import { computed, useAttrs } from "vue";

defineOptions({ inheritAttrs: false });

// The attributes forwarded to the component root.
const attributes = useAttrs();

// All attributes except class, spread onto the root element separately so that
// class can be handled via cn() without doubling up.
const attrsWithoutClass = computed(() => {
	// The attributes passed through after merging the root class.
	const { class: _omitted, ...rest } = attributes;

	return rest;
});
</script>
