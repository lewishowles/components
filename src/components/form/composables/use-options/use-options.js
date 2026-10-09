import { computed, unref } from "vue";
import { isNonEmptyObject } from "@lewishowles/helpers/object";
import { isNonEmptyArray } from "@lewishowles/helpers/array";
import { isNonEmptyString } from "@lewishowles/helpers/string";
import { isNumber } from "@lewishowles/helpers/number";
import { nanoid } from "nanoid";

/**
 * Standardise a set of options into a format that can be used by other
 * components. Options can be provided in a range of formats:
 *
 * - An array of strings or numbers, used as the key and value
 * - An array of objects, containing a key and value pair
 * - An array of any objects when combined with the labelKey, valueKey, and
 *   descriptionKey properties.
 * - An array containing any combination of the above, or
 * - An object where each key-value pair will be turned into a single option.
 *
 * @param  {object[]|object|Ref<object[]|object>}  providedOptions
 *     The options in any of the supported formats, or a ref holding them.
 * @param  {object}  options
 *     Keys used to read option objects.
 * @param  {string}  [options.labelKey="label"]
 *     The key containing each option's label.
 * @param  {string}  [options.valueKey="value"]
 *     The key containing each option's value.
 * @param  {string}  [options.descriptionKey="description"]
 *     The key containing each option's description.
 *
 * @returns  {object}
 *     The standardised options as a computed value.
 */
export default function useOptions(
	providedOptions,
	{ labelKey = "label", valueKey = "value", descriptionKey = "description" } = {},
) {
	// Our standardised options, converting the range of allowed options formats
	// into an array of objects containing a label and a value.
	const options = computed(() => {
		// The current options supplied by the component.
		const originalOptions = unref(providedOptions);

		if (!isNonEmptyObject(providedOptions) && !isNonEmptyArray(providedOptions)) {
			return [];
		}

		// The valid options, converted to one shared shape.
		const internalOptions = [];

		// A single object, converting each key-value pair into an option.
		if (isNonEmptyObject(originalOptions)) {
			for (const value in originalOptions) {
				if (!Object.hasOwn(originalOptions, value)) {
					continue;
				}

				// The object's property value becomes the displayed label.
				const label = originalOptions[value];

				internalOptions.push({
					label,
					value,
					originalOption: originalOptions[value],
				});
			}
		}

		// An array of options is converted one item at a time.
		if (isNonEmptyArray(originalOptions)) {
			originalOptions.forEach((option) => {
				// Strings and numbers can supply both the label and value.
				const isSimpleOption = isNumber(option) || isNonEmptyString(option);

				if (!isSimpleOption && !isNonEmptyObject(option)) {
					return;
				}

				// A string or a number, we use it for both the key and the
				// value.
				if (isSimpleOption) {
					internalOptions.push({
						label: option,
						value: option,
						originalOption: option,
					});

					return;
				}

				// An object that contains both required keys, either those
				// provided by the user, or the default "label" and "value".
				if (Object.hasOwn(option, labelKey) && Object.hasOwn(option, valueKey)) {
					// The option shape used by grouped inputs.
					const internalOption = {
						label: option[labelKey],
						value: option[valueKey],
						originalOption: option,
					};

					// The option's description, if it has one.
					const description = option[descriptionKey];

					if (description !== undefined) {
						internalOption.description = description;
					}

					internalOptions.push(internalOption);
				}
			});
		}

		if (!isNonEmptyArray(internalOptions)) {
			return [];
		}

		// Each option needs an ID to link its label and input. Its position
		// determines which option is first or last in the list.
		const lastOptionIndex = internalOptions.length - 1;

		return internalOptions.map((option, optionIndex) => {
			option.first = optionIndex === 0;
			option.last = optionIndex === lastOptionIndex;
			option.id = nanoid();

			return option;
		});
	});

	return {
		options,
	};
}
