<template>
	<div
		v-bind="{
			'aria-valuenow': internalCurrentStep,
			'aria-valuemin': 1,
			'aria-valuemax': stepCount,
			'aria-valuetext': `${percentageValue}%`,
			'aria-labelledby': internalId,
		}"
		role="progressbar"
		data-component="step-indicator"
		data-test="step-indicator"
	>
		<div class="flex flex-col gap-3" data-part="progress" data-test="step-indicator-progress">
			<div class="flex items-start gap-2 text-sm">
				<span class="text-content-muted shrink-0" data-test="step-indicator-current-step">
					<slot name="current-step">Step {{ currentStep }} of {{ stepCount }}</slot>
				</span>

				<span class="shrink-0" aria-hidden="true">{{ " · " }}</span>

				<span
					class="text-content-strong font-semibold"
					v-bind="{ id: internalId }"
					data-part="label"
					data-test="step-indicator-label"
				>
					<slot />
				</span>
			</div>

			<div class="flex h-1 w-full gap-2">
				<div
					v-for="segment in segments"
					:key="segment.step"
					:class="{
						'bg-(--control-selected-surface)': segment.complete,
						'bg-border': !segment.complete,
					}"
					class="h-full flex-1 rounded-full transition-colors ease-out"
					:data-complete="segment.complete"
					data-part="segment"
				/>
			</div>
		</div>
	</div>
</template>

<script setup>
/**
 * Displays the current step and progress through a sequence.
 */
import { clamp } from "@lewishowles/helpers/number";
import { computed, useId } from "vue";

// The current step and the total number of steps.
const props = defineProps({
	/**
	 * The user's current step.
	 */
	currentStep: {
		type: Number,
		default: 1,
	},

	/**
	 * The total number of steps in this process or flow.
	 */
	stepCount: {
		type: Number,
		required: true,
	},
});

// The internal current value, allowing us to bind the current value to the
// provided minimum and maximum.
const internalCurrentStep = computed(() => clamp(props.currentStep, 1, props.stepCount));
// The unique part of this step indicator's ID, different for each instance.
const uid = useId();
// A stable ID linking the indicator to its label.
const internalId = computed(() => `step-indicator-${uid}`);

// The relative width of the bar, representing the current step.
const proportionalValue = computed(() => {
	if (props.stepCount <= 0) {
		return 0;
	}

	return internalCurrentStep.value / props.stepCount;
});

// The percentage bar width - as a number between 0 and 100.
const percentageValue = computed(() => proportionalValue.value * 100);

// The completion status for each step in the indicator.
const segments = computed(() =>
	Array.from({ length: props.stepCount }, (_, index) => ({
		step: index + 1,
		complete: index < internalCurrentStep.value,
	})),
);
</script>
