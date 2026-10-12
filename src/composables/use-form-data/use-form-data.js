import { pick, pickAs } from "@lewishowles/helpers/object";
import { getDateParts } from "@lewishowles/helpers/date";
import { isDefined } from "@lewishowles/helpers/general";
import { ref, toRaw, watch } from "vue";
import { cloneFormData } from "@/utilities/clone-form-data.js";

/**
 * Normalise field values for form initialisation based on declared field types.
 *
 * @param  {object}  data
 *     The picked/renamed form data object.
 * @param  {object}  fieldTypes
 *     Field type transformations keyed by form field name, each value one of
 *     "nullable-number", "nullable-string", "epoch-milliseconds",
 *     "epoch-seconds", or "iso-date".
 *
 * @returns  {object}
 *     A new object with normalised values.
 */
export function normaliseForInitialisation(data, fieldTypes) {
	// The form values after the declared field-type conversions.
	const result = {};

	for (const [key, value] of Object.entries(data)) {
		// The conversion requested for this field, if any.
		const fieldType = fieldTypes[key];

		if (fieldType === "nullable-number") {
			result[key] = isDefined(value) ? String(value) : "";
		} else if (fieldType === "nullable-string") {
			result[key] = isDefined(value) ? value : "";
		} else if (["epoch-milliseconds", "epoch-seconds", "iso-date"].includes(fieldType)) {
			// Seconds must become milliseconds before the date helper reads
			// them.
			const dateValue =
				fieldType === "epoch-seconds" && isDefined(value) && value !== "" ? value * 1000 : value;

			// The stored date's day, month and year, or null when the value is
			// missing or invalid.
			const parts = getDateParts(dateValue);

			result[key] =
				parts === null
					? { day: "", month: "", year: "" }
					: {
							day: String(parts.day),
							month: String(parts.month),
							year: String(parts.year),
						};
		} else {
			result[key] = value;
		}
	}

	return result;
}

/**
 * Pick and optionally rename fields from the source value.
 *
 * @param  {object}  value
 *     The resolved source value.
 * @param  {string[]|object}  fields
 *     Either an array of keys to pick, or an object mapping form field names to
 *     source keys for renaming.
 *
 * @returns  {object}
 *     The picked (and optionally renamed) form data object.
 */
function resolveFields(value, fields) {
	// No fields specified; nothing to pick.
	if (!fields) {
		return {};
	}

	// Array form: pick listed keys directly from the source.
	if (Array.isArray(fields)) {
		return pick(value, fields);
	}

	// Object form: map each form field name to its source key.
	return pickAs(value, fields);
}

/**
 * Map source data with the same function or options accepted by `useFormData`.
 *
 * @param  {unknown}  value
 *     The resolved source value to map.
 * @param  {function|object}  mapper
 *     A function that maps the source value to the initial form data, or a
 *     `{ fields, fieldTypes }` object that picks fields and converts their
 *     types. Defaults to a deep copy of the source value.
 *
 * @returns  {object}
 *     The mapped form data object.
 */
export function mapFormData(value, mapper = (data) => cloneFormData(toRaw(data))) {
	if (typeof mapper === "function") {
		return mapper(value);
	}

	// The fields to select and their optional value conversions.
	const { fields, fieldTypes = {} } = mapper;
	// A copy of the selected source fields that can be normalised safely.
	const selectedFields = cloneFormData(resolveFields(toRaw(value), fields));

	return normaliseForInitialisation(selectedFields, fieldTypes);
}

/**
 * Initialise form data once when an async source first becomes available.
 *
 * Gate the form on the query's `isReady` so fields mount after data arrives.
 *
 * @param  {ref}  source
 *     The async data ref, usually from a Pinia Colada query.
 * @param  {function|object}  mapper
 *     A function that maps the source value to the initial form data, or a
 *     `{ fields, fieldTypes }` object that picks fields and converts their
 *     types. Defaults to a deep copy of the source value.
 *
 * @returns  {object}
 *     The form data ref, populated when the source first becomes available.
 */
export function useFormData(source, mapper = (data) => cloneFormData(toRaw(data))) {
	// The form data, populated once the source first resolves.
	const formData = ref({});
	// Whether the first available source value has already populated the form.
	const populated = ref(false);

	// Populate once so later query updates do not overwrite form edits.
	watch(
		source,
		(value) => {
			if (!value || populated.value) {
				return;
			}

			populated.value = true;
			formData.value = mapFormData(value, mapper);
		},
		{ immediate: true },
	);

	return formData;
}
