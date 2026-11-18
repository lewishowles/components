<template>
	<div
		v-bind="{
			role: variantRole,
			'aria-valuenow': isIndeterminate ? null : internalValue,
			'aria-valuemin': isIndeterminate ? null : min,
			'aria-valuemax': isIndeterminate ? null : max,
			'aria-valuetext': isIndeterminate ? null : valueText,
			'aria-labelledby': internalId,
		}"
		class="[--progress-bar-fill:var(--primary-fill)] dark:[--progress-bar-fill:var(--primary-200)]"
		data-component="progress-bar"
		data-test="progress-bar"
		:data-indeterminate="isIndeterminate || null"
	>
		<conditional-wrapper
			v-bind="{ wrap: showLabel || showValue, tag: 'div' }"
			class="mb-1 flex gap-2"
		>
			<div
				:class="{ 'sr-only': !showLabel }"
				v-bind="{ id: internalId }"
				data-part="label"
				data-test="progress-bar-label"
			>
				<slot />
			</div>

			<div v-if="showValue" class="ms-auto" data-part="value" data-test="progress-bar-value">
				<slot name="value" v-bind="{ current: internalValue, percentage: percentageValue }">
					{{ percentageValue }}%
				</slot>
			</div>
		</conditional-wrapper>

		<div :class="resolvedTrackClasses" data-part="track">
			<div
				v-if="isIndeterminate"
				:class="
					cn(
						'animate-progress-indeterminate absolute inset-y-0 w-1/4 rounded-full motion-reduce:w-full motion-reduce:animate-pulse',
						resolvedBarClasses,
					)
				"
				data-part="bar"
				data-test="progress-bar-indeterminate"
			/>

			<div
				v-else
				:class="cn('transition-[width] ease-out', resolvedBarClasses)"
				:style="{ width: `${percentageValue}%` }"
				data-part="bar"
				data-test="progress-bar-fill"
			/>
		</div>
	</div>
</template>

<script setup>
/**
 * Show determinate or indeterminate progress with an accessible value.
 */
import { clamp, toPercentage } from "@lewishowles/helpers/number";
import { computed, useId } from "vue";
import { isFunction } from "@lewishowles/helpers/general";
import { cn } from "@/utilities/cn.js";

// Values and display options for the progress indicator.
const props = defineProps({
	/**
	 * The current value represented by the progress bar. Pass `null` to render
	 * an indeterminate bar.
	 */
	current: {
		default: 0,
		validator: (value) => value === null || typeof value === "number",
	},

	/**
	 * The minimum value of the progress bar, used to determine how much of the
	 * bar is filled based on the current value.
	 */
	min: {
		type: Number,
		default: 0,
	},

	/**
	 * The maximum value of the progress bar, used to determine how much of the
	 * bar is filled based on the current value.
	 */
	max: {
		type: Number,
		default: 100,
	},

	/**
	 * The kind of progress bar. Use `"progress"` for tasks with a known
	 * endpoint (e.g. file upload or a multi-step wizard). Use `"meter"` for
	 * measurements within a fixed range (e.g. disk usage or battery level).
	 */
	variant: {
		type: String,
		default: "progress",
	},

	/**
	 * Whether to show the label to the user.
	 */
	showLabel: {
		type: Boolean,
		default: false,
	},

	/**
	 * Whether to show the value to the user, formatted as a percentage.
	 */
	showValue: {
		type: Boolean,
		default: false,
	},

	/**
	 * A function that receives the current value and returns a custom string
	 * for `aria-valuetext`. Use this in situations where providing a
	 * human-friendly description instead of the default percentage makes more
	 * sense, for example, `"3 of 10 files uploaded"`. Only called when the bar
	 * is not indeterminate.
	 */
	getValueLabel: {
		type: Function,
		default: null,
	},

	/**
	 * Additional classes to apply to the track, merged on top of the track's
	 * base styles. Any provided classes that conflict with base classes will
	 * override as necessary.
	 */
	trackClasses: {
		type: [String, Array, Object],
		default: null,
	},

	/**
	 * Additional classes to apply to the bar, merged on top of the bar's base
	 * styles. Any provided classes that conflict with base classes will
	 * override as necessary.
	 */
	barClasses: {
		type: [String, Array, Object],
		default: null,
	},
});

// The valid variant values and their corresponding ARIA roles.
const progressVariants = { METER: "meter", PROGRESS: "progress" };
// Whether the bar represents an unknown quantity rather than a specific value.
const isIndeterminate = computed(() => props.current === null);

// The resolved track classes, merging the base track styles with the
// indeterminate positioning requirement and any user overrides.
const resolvedTrackClasses = computed(() =>
	cn(
		"h-2 rounded-full bg-border",
		{ "relative overflow-hidden": isIndeterminate.value },
		props.trackClasses,
	),
);

// Merge the bar's base styles with user classes.
const resolvedBarClasses = computed(() =>
	cn("h-full rounded-full bg-(--progress-bar-fill)", props.barClasses),
);

// The internal current value, clamped between min and max.
const internalValue = computed(() => {
	if (isIndeterminate.value) {
		return null;
	}

	return clamp(props.current, props.min, props.max);
});

// The internal ID of this progress bar, used to link the bar to its label.
const uid = useId();
// Link the progress bar to its label.
const internalId = computed(() => `progress-bar-${uid}`);

// The percentage bar width; a whole number between 0 and 100.
const percentageValue = computed(() => {
	if (isIndeterminate.value || props.max <= props.min) {
		return 0;
	}

	return Math.round(toPercentage(internalValue.value - props.min, props.max - props.min));
});

// The ARIA role, based on the variant.
const variantRole = computed(() => {
	if (props.variant === progressVariants.METER) {
		return "meter";
	}

	return "progressbar";
});

// The text announced by screen readers for the current value. Uses the
// getValueLabel function when provided, otherwise defaults to a percentage.
const valueText = computed(() => {
	if (isFunction(props.getValueLabel)) {
		return props.getValueLabel(internalValue.value);
	}

	return `${percentageValue.value}%`;
});
</script>
