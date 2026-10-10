<template>
	<div v-if="haveSlices && haveLabel" data-component="donut-chart" data-test="donut-chart">
		<span :id="labelId" class="sr-only">
			<slot name="label" />
		</span>

		<svg
			v-bind="{
				...$attrs,
				role: 'img',
				'aria-labelledby': haveLabel ? labelId : undefined,
				'aria-describedby': haveDescription ? descId : undefined,
				viewBox: `0 0 ${svgSize} ${svgSize}`,
			}"
		>
			<desc v-if="haveDescription" :id="descId">
				<slot name="description" />
			</desc>

			<path
				v-for="(slice, index) in slices"
				:key="slice.id"
				class="animate-fade-in stagger origin-center"
				:style="{ fill: series[index]?.color, '--stagger-index': index + 1 }"
				v-bind="{
					d: slice.commands,
					transform: `rotate(${slice.rotation})`,
				}"
				data-part="segment"
				data-test="donut-chart-segment"
			/>
		</svg>

		<table class="sr-only" data-test="donut-chart-data">
			<caption>
				<slot name="label" />
			</caption>

			<tbody>
				<tr v-for="(entry, index) in series" :key="index">
					<th scope="row">{{ entry.label || `Segment ${index + 1}` }}</th>
					<td>{{ entry.value }}</td>
				</tr>
			</tbody>
		</table>
	</div>
</template>

<script setup>
/**
 * Show proportional segments as a doughnut with an accessible data table.
 */
import { computed, onMounted, useId, useSlots } from "vue";
import { useChartConfig } from "@/composables/use-chart-config/use-chart-config";
import { isNonEmptyArray } from "@lewishowles/helpers/array";
import { isNonEmptySlot } from "@lewishowles/helpers/vue";
import { isNumber, toPercentage } from "@lewishowles/helpers/number";

// The chart data used to draw slices and label the accessible table.
const props = defineProps({
	/**
	 * The segments to display, each with a `label` and `value`. The sum of
	 * values determines the proportions. Prefer this to `values` because the
	 * labels also appear in the accessible table.
	 */
	segments: {
		type: Array,
		default: () => [],
	},
});

defineOptions({ inheritAttrs: false });

// Slots provide the chart's accessible name and optional description.
const slots = useSlots();
// Stable IDs for linking aria attributes to their labelling elements.
const labelId = useId();
// Link the SVG to its optional description.
const descId = useId();
// Base ID for slice keys, combined with each slice's index.
const sliceBaseId = useId();
// Whether a label slot has been provided.
const haveLabel = computed(() => isNonEmptySlot(slots.label));
// Whether a description slot has been provided for the SVG <desc> element.
const haveDescription = computed(() => isNonEmptySlot(slots["description"]));
// The size of the SVG viewbox.
const svgSize = 100;
// The centre point of the SVG based on its size.
const svgCentre = svgSize / 2;
// The radius of the circle.
const radius = svgCentre;
// The thickness of the doughnut.
const borderSize = 20;
// The inner radius for our doughnut hole.
const innerRadius = radius - borderSize;
// Turn our segments into an appropriate series.
const { series } = useChartConfig(props.segments);
// Whether any slices exist to render.
const haveSlices = computed(() => isNonEmptyArray(slices.value));

// The total value, from which we determine slice proportions. If any value
// isn't a number or is negative, we back out of creating the chart.
const total = computed(() => {
	// The slice values, which must all be non-negative numbers to be summed.
	const values = series.value.map((entry) => entry.value);

	if (!isNonEmptyArray(values)) {
		return 0;
	}

	if (!values.every((value) => isNumber(value) && value >= 0)) {
		return 0;
	}

	return values.reduce((accumulator, currentValue) => accumulator + currentValue, 0);
});

// Slices based on the resolved values. Returns empty if total is zero.
const slices = computed(() => {
	if (total.value === 0) {
		return [];
	}

	// Rotate each slice past the slices that precede it.
	let cumulativePercentage = 0;

	return series.value.map((entry, index) => {
		// Keep each slice's path, rotation, and key together.
		const slice = {
			commands: getDrawCommandsForValue(entry.value),
			rotation: cumulativePercentage * 3.6,
			id: `${sliceBaseId}-${index}`,
		};

		cumulativePercentage += toPercentage(entry.value, total.value);

		return slice;
	});
});

// Warn in development when the chart has no accessible name.
onMounted(() => {
	if (import.meta.env.DEV && !haveLabel.value) {
		console.warn("[donut-chart] No accessible name found for the chart. Provide a `label` slot.");
	}
});

/**
 * Get the SVG commands that draw a doughnut slice for the given value.
 *
 * @param  {number}  value
 *     The value for which to draw a slice.
 *
 * @returns  {string}
 *     The SVG path commands for this slice.
 */
function getDrawCommandsForValue(value) {
	// The angle sets the arc size relative to the chart total.
	const angle = (value / total.value) * 360;
	// SVG arcs over half a circle use the large-arc flag.
	const longPathFlag = angle > 180 ? 1 : 0;
	// Collect the outer and inner arcs into one slice path.
	const commands = [];

	commands.push(`M ${radius} 0`);

	commands.push(
		`A ${radius} ${radius} 0 ${longPathFlag} 1 ${getCircleCoordinateForAngle(angle, radius)}`,
	);

	commands.push(`L ${getCircleCoordinateForAngle(angle, innerRadius)}`);
	commands.push(`A ${innerRadius} ${innerRadius} 0 ${longPathFlag} 0 ${svgCentre} ${borderSize}`);

	return commands.join(" ");
}

/**
 * Find where the angle ends on a circle with the given radius.
 *
 * @param  {number}  angle
 *     The angle for which to get the point on the circumference.
 * @param  {number}  radius
 *     The radius of the circle for which we're getting our co-ordinate.
 *
 * @returns  {string}
 *     The SVG coordinates for the point, or `0 0` for invalid inputs.
 */
function getCircleCoordinateForAngle(angle, radius) {
	if (!isNumber(angle) || !isNumber(radius)) {
		return "0 0";
	}

	// Offset the horizontal position from the SVG's centre.
	const coordinateX = radius * Math.sin((angle * Math.PI) / 180) + 50;
	// Offset the vertical position from the SVG's centre.
	const coordinateY = -radius * Math.cos((angle * Math.PI) / 180) + 50;

	return `${coordinateX} ${coordinateY}`;
}
</script>
