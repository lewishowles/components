<template>
	<div data-component="form-fieldset" data-test="form-fieldset">
		<div :class="headerClass">
			<component :is="headingLevel" :class="resolvedTitleClasses">
				<slot name="title" />
			</component>

			<div class="flex flex-col gap-4">
				<slot name="introduction" />
			</div>
		</div>

		<form-layout v-bind="{ class: layoutClasses }">
			<slot />
		</form-layout>
	</div>
</template>

<script setup>
/**
 * Group related form fields under a heading.
 */
import { computed, inject } from "vue";
import { cn } from "@/utilities/cn.js";

// The public settings used to render this component.
const props = defineProps({
	/**
	 * The heading level to use for this fieldset.
	 */
	headingLevel: {
		type: String,
		default: "h2",
	},

	/**
	 * Additional classes to apply to the title, merged on top of the title's
	 * base styles. Any provided classes that conflict with base classes will
	 * override as necessary.
	 */
	titleClasses: {
		type: [String, Array, Object],
		default: null,
	},

	/**
	 * Additional classes to pass to the inner form-layout, merged via `cn` to
	 * resolve Tailwind conflicts. Useful for overriding the default gap.
	 */
	layoutClasses: {
		type: String,
		default: "",
	},
});

// Whether the parent form requests compact spacing.
const { isCompact } = inject("form", {});

// Classes used for the fieldset header.
const headerClass = computed(() =>
	cn("border-border border-b", isCompact?.value ? "mb-4 pb-4" : "mb-6 pb-6"),
);

// Classes used for the fieldset title.
const resolvedTitleClasses = computed(() =>
	cn(
		"text-content-strong font-bold",
		isCompact?.value ? "text-xl" : "text-3xl",
		props.titleClasses,
	),
);
</script>
