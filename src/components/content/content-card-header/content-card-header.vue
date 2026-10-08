<template>
	<div
		:class="
			cn(
				'border-border bg-surface flex flex-wrap items-center justify-between gap-4 border px-[1em] py-[0.75em] not-first:border-t-0 first:rounded-t-xl last:rounded-b-xl',
				attributes.class,
			)
		"
		v-bind="attrsWithoutClass"
		data-component="content-card-header"
		data-part="header"
		data-test="content-card-header"
	>
		<slot name="header">
			<div v-if="haveTitleArea" class="flex items-center gap-2">
				<div v-if="haveIcon" :class="iconClasses" data-test="content-card-icon">
					<slot name="icon" />
				</div>

				<component
					:is="headingLevel"
					v-if="haveDefault"
					class="text-content-strong font-semibold"
					data-test="content-card-title"
				>
					<slot />
				</component>
			</div>

			<div v-if="haveAdditional" data-test="content-card-header-additional">
				<slot name="additional" />
			</div>
		</slot>
	</div>
</template>

<script setup>
/**
 * Shows the icon, title, and additional content at the top of a content card.
 */
import { cn } from "@/utilities/cn.js";
import { computed, useAttrs, useSlots } from "vue";
import { isNonEmptySlot } from "@lewishowles/helpers/vue";

defineOptions({ inheritAttrs: false });

defineProps({
	/**
	 * The heading level to use for the title.
	 */
	headingLevel: {
		type: String,
		default: "h2",
	},

	/**
	 * Classes to apply around the icon slot.
	 */
	iconClasses: {
		type: [String, Array, Object],
		default: "text-primary",
	},
});

// The attributes forwarded to the component root.
const attributes = useAttrs();
// The slots used to decide which optional content is present.
const slots = useSlots();
// Whether the default slot (title text) has been provided.
const haveDefault = computed(() => isNonEmptySlot(slots.default));
// Whether an icon has been provided.
const haveIcon = computed(() => isNonEmptySlot(slots.icon));
// Whether additional header content has been provided.
const haveAdditional = computed(() => isNonEmptySlot(slots.additional));
// Whether the title area (heading + icon) should be rendered.
const haveTitleArea = computed(() => haveIcon.value || haveDefault.value);

// All attributes except class, spread onto the root element separately so that
// class can be handled via cn() without doubling up.
const attrsWithoutClass = computed(() => {
	// The attributes passed through after merging the root class.
	const { class: _omitted, ...rest } = attributes;

	return rest;
});
</script>
