<template>
	<component
		:is="tag"
		class="border-border"
		v-bind="{
			class: { 'border-t': isHorizontal, 'border-s': isVertical },
			'aria-hidden': !isSemantic,
			'aria-orientation': explicitOrientation,
		}"
		data-component="content-separator"
		data-test="content-separator"
	/>
</template>

<script setup>
/**
 * Separates content regions visually or semantically.
 */
import { computed } from "vue";

// The options supplied to this content separator component.
const props = defineProps({
	/**
	 * The tag to use for this separator. Use `div` for a visual separator with
	 * no semantic meaning, and `hr` for a separator that marks a thematic break
	 * in content.
	 */
	tag: {
		type: String,
		default: "div",
	},

	/**
	 * The orientation of the separator. Use `horizontal` for a line that
	 * separates content above and below, and `vertical` for one that separates
	 * content side by side.
	 */
	orientation: {
		type: String,
		default: "horizontal",
	},
});

// Whether the separator uses the horizontal orientation.
const isHorizontal = computed(() => props.orientation !== "vertical");
// Whether the separator uses the vertical orientation.
const isVertical = computed(() => props.orientation === "vertical");
// Whether this separator is a break in content, or just decorative.
const isSemantic = computed(() => props.tag === "hr");
// The orientation to announce, only for a semantic hr separator.
const explicitOrientation = computed(() => (isSemantic.value ? props.orientation : undefined));
</script>
