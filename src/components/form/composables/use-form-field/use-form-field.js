import { computed, useSlots } from "vue";
import { isNonEmptySlot } from "@lewishowles/helpers/vue";
import useInputId from "@/components/form/composables/use-input-id/use-input-id";

/**
 * Consolidate form field boilerplate, such as ID generation.
 *
 * @param  {object}  options
 *     Configuration for the field IDs.
 * @param  {string}  options.id
 *     An optional ID for the field. Generates a random ID if not provided.
 *
 * @returns  {object}
 *     IDs and slot state for the field's supplementary content.
 */
export default function useFormField({ id } = {}) {
	// The slots that supply supplementary field content.
	const slots = useSlots();
	// Generated IDs for our form fragments.
	const { inputId } = useInputId(id);
	// The ID linking the field to its introduction.
	const introductionId = computed(() => `${inputId.value}-introduction`);
	// The ID linking the field to its error.
	const errorId = computed(() => `${inputId.value}-error`);
	// The ID linking the field to its help text.
	const helpId = computed(() => `${inputId.value}-help`);
	// Whether each type of supplementary content has been provided via slots.
	const haveIntroduction = computed(() => isNonEmptySlot(slots.introduction));
	// Whether the field has a help slot.
	const haveHelp = computed(() => isNonEmptySlot(slots.help));
	// Whether the field has an error slot.
	const haveError = computed(() => isNonEmptySlot(slots.error));

	// Combined aria-describedby value from all present supplementary IDs.
	const describedBy = computed(() => {
		// The IDs of supplementary slots that are present.
		const ids = [];

		if (haveIntroduction.value) {
			ids.push(introductionId.value);
		}

		if (haveHelp.value) {
			ids.push(helpId.value);
		}

		if (haveError.value) {
			ids.push(errorId.value);
		}

		return ids.length ? ids.join(" ") : undefined;
	});

	return {
		describedBy,
		errorId,
		haveError,
		haveHelp,
		haveIntroduction,
		helpId,
		inputId,
		introductionId,
		invalid: haveError,
	};
}
