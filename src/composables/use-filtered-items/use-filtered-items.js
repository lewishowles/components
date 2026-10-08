import { arrayLength, isNonEmptyArray } from "@lewishowles/helpers/array";
import { computed, toValue } from "vue";
import { getPathValue } from "@lewishowles/helpers/object";

/**
 * Filter a reactive item list by exact property matches.
 *
 * @param  {object[]|Ref<object[]>|(() => object[])}  items
 *     The source items to filter.
 * @param  {object|Ref<object>|(() => object)}  [filters]
 *     Property paths and expected values. A path mapped to an array matches any
 *     of its values.
 *
 * @returns  {object}
 *     The matching items, their count, and whether any match exists.
 */
export function useFilteredItems(items, filters = {}) {
	// The filter entries to apply to each item.
	const filterEntries = computed(() => {
		// The current filters, whether supplied directly or reactively.
		const activeFilters = toValue(filters);

		if (!activeFilters) {
			return [];
		}

		return Object.entries(activeFilters);
	});

	// The items matching the provided filters.
	const filteredItems = computed(() => {
		// The current source items, whether supplied directly or reactively.
		const sourceItems = toValue(items);

		if (!isNonEmptyArray(sourceItems)) {
			return [];
		}

		if (!isNonEmptyArray(filterEntries.value)) {
			return sourceItems;
		}

		return sourceItems.filter((item) => {
			return filterEntries.value.every(([propertyPath, expectedValue]) => {
				// The accepted values, with a single value wrapped in a list.
				const expectedValues = Array.isArray(expectedValue) ? expectedValue : [expectedValue];
				// The item's value at the possibly nested property path.
				const actualValue = getPathValue(item, propertyPath);

				return expectedValues.includes(actualValue);
			});
		});
	});

	// The number of matching items.
	const count = computed(() => arrayLength(filteredItems.value));
	// Whether any matching items are available.
	const have = computed(() => count.value > 0);

	return {
		count,
		have,
		items: filteredItems,
	};
}
