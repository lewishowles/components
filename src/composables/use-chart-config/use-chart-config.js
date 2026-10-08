import { computed, toValue } from "vue";
import { isNonEmptyArray } from "@lewishowles/helpers/array";

// The number of chart colour tokens defined in theme.css.
const PALETTE_SIZE = 8;

/**
 * Extend chart segments with accessible palette colours for charts and legends.
 *
 * Colours are assigned by position and start again from the first colour after
 * the eighth segment. Override any `--color-chart-N` token in `:root` to
 * retheme charts.
 *
 * @param  {Array|object|Function}  segments
 *     Segments as an array, ref, or getter, each with `label` and `value`.
 *
 * @returns  {object}
 *     The coloured series and a helper for looking up chart colours.
 */
export function useChartConfig(segments) {
	// The internal segments, derived from the provided segments.
	const resolvedSegments = computed(() => {
		// The current segments, whether supplied directly or reactively.
		const items = toValue(segments);

		if (!isNonEmptyArray(items)) {
			return [];
		}

		return items;
	});

	// The extended series: each segment paired with its chart colour.
	const series = computed(() =>
		resolvedSegments.value.map((segment, index) => ({
			color: getColor(index),
			label: segment.label,
			value: segment.value,
		})),
	);

	/**
	 * Get the CSS variable for the chart colour at the given index, wrapping
	 * when the index exceeds the palette size.
	 *
	 * @param  {number}  index
	 *     The zero-based segment index.
	 *
	 * @returns  {string}
	 *     The CSS variable for the colour at the given index.
	 */
	function getColor(index) {
		return `var(--color-chart-${(index % PALETTE_SIZE) + 1})`;
	}

	return { getColor, series };
}
