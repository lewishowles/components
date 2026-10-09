import { computed } from "vue";
import { isNonEmptyString } from "@lewishowles/helpers/string";
import { nanoid } from "nanoid";

/**
 * Generate an ID for an input, depending on whether an ID is provided by the
 * component.
 *
 * @param  {string}  [id]
 *     An optional ID supplied by the field.
 *
 * @returns  {object}
 *     The input ID as a computed value.
 */
export default function useInputId(id) {
	// The input and label share the supplied ID, or a generated ID.
	const inputId = computed(() => {
		if (isNonEmptyString(id)) {
			return id;
		}

		return nanoid();
	});

	return {
		inputId,
	};
}
