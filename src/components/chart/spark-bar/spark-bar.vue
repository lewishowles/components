<template>
	<div
		v-bind="rootAttributes"
		:class="rootClasses"
		role="meter"
		data-component="spark-bar"
		data-test="spark-bar"
	>
		<div :class="trackMergedClasses" data-part="track">
			<div :class="barMergedClasses" data-part="bar" :style="{ width: `${percentageValue}%` }" />
		</div>

		<div :class="valueMergedClasses" data-part="value" data-test="spark-bar-value">
			<slot v-bind="{ current: internalValue, min, max, percentage: percentageValue }">
				{{ percentageValue }}%
			</slot>
		</div>
	</div>
</template>

<script setup>
/**
 * Show a compact value meter with a bar and visible percentage.
 */
import { clamp, toPercentage } from "@lewishowles/helpers/number";
import { computed, useAttrs } from "vue";
import { cn } from "@/utilities/cn.js";

defineOptions({ inheritAttrs: false });

// Values and styling options for the compact meter.
const props = defineProps({
	/**
	 * The current value represented by the spark bar.
	 */
	current: {
		type: Number,
		default: 0,
	},

	/**
	 * The minimum value of the spark bar. This determines how much of the bar
	 * is filled by the current value.
	 */
	min: {
		type: Number,
		default: 0,
	},

	/**
	 * The maximum value of the spark bar. This determines how much of the bar
	 * is filled by the current value.
	 */
	max: {
		type: Number,
		default: 100,
	},

	/**
	 * Classes to apply to the track, which is the background behind the bar.
	 */
	trackClasses: {
		type: [String, Array, Object],
		default: undefined,
	},

	/**
	 * Classes to apply to the bar, which indicates the current value.
	 */
	barClasses: {
		type: [String, Array, Object],
		default: undefined,
	},

	/**
	 * Classes to apply to the value display.
	 */
	valueClasses: {
		type: [String, Array, Object],
		default: undefined,
	},
});

// Attributes supplied to the root meter element.
const attributes = useAttrs();
// Classes for the root meter element.
const rootClasses = computed(() => cn("flex items-center gap-4", attributes.class));

// The attributes to forward to the root, without duplicate class handling.
const attrsWithoutClass = computed(() => {
	// Forward other attributes while classes are merged separately.
	const { class: _omitted, ...rest } = attributes;

	return rest;
});

// Attributes applied to the root meter element.
const rootAttributes = computed(() => ({
	...attrsWithoutClass.value,
	"aria-valuenow": internalValue.value,
	"aria-valuemin": props.min,
	"aria-valuemax": props.max,
}));

// Classes for the track behind the bar.
const trackMergedClasses = computed(() =>
	cn("grow h-1 rounded-full bg-border", props.trackClasses),
);

// Classes for the bar showing the current value.
const barMergedClasses = computed(() =>
	cn(
		"h-full rounded-full bg-(--control-selected-surface) transition-[width] ease-out",
		props.barClasses,
	),
);

// Classes for the visible value.
const valueMergedClasses = computed(() => cn("text-sm", props.valueClasses));
// The internal current value, clamped between min and max.
const internalValue = computed(() => clamp(props.current, props.min, props.max));

// The percentage bar width - as a whole number between 0 and 100.
const percentageValue = computed(() => {
	if (props.max <= props.min) {
		return 0;
	}

	return Math.round(toPercentage(internalValue.value - props.min, props.max - props.min));
});
</script>
