<template>
	<div
		:class="
			cn(
				'border-border flex flex-row border not-first:border-t-0 first:rounded-t-xl last:rounded-b-xl',
				attributes.class,
			)
		"
		v-bind="attrsWithoutClass"
		data-component="content-card-columns"
		data-part="columns"
		data-test="content-card-columns"
	>
		<slot />
	</div>
</template>

<script setup>
/**
 * Arranges related content card sections in columns.
 */
import { cn } from "@/utilities/cn.js";
import { computed, provide, useAttrs } from "vue";

defineOptions({ inheritAttrs: false });

// The attributes forwarded to the component root.
const attributes = useAttrs();

provide("content-card-columns", true);

// All attributes except class, spread onto the root element separately so that
// class can be handled via cn() without doubling up.
const attrsWithoutClass = computed(() => {
	// The attributes passed through after merging the root class.
	const { class: _omitted, ...rest } = attributes;

	return rest;
});
</script>
