import { callComponentMethod } from "@lewishowles/helpers/vue";

import {
	computed,
	nextTick,
	onUnmounted,
	reactive,
	ref,
	toRaw,
	toRef,
	toValue,
	unref,
	watch,
} from "vue";

import { isDefined, isEqual, isFunction } from "@lewishowles/helpers/general";
import { isNonEmptyArray } from "@lewishowles/helpers/array";
import { isNonEmptyObject, isObject } from "@lewishowles/helpers/object";
import { isNonEmptyString } from "@lewishowles/helpers/string";
import { toDateFromParts, toEpochMilliseconds } from "@lewishowles/helpers/date";
import { mapFormData } from "@/composables/use-form-data/use-form-data.js";
import { cloneFormData } from "@/utilities/clone-form-data.js";
import { registerDirtyForm, unregisterDirtyForm } from "./dirty-forms-registry.js";
import { validateForm } from "@lewishowles/helpers/form";

// Key used for errors without a field name.
const ROOT_ERROR_KEY = "";
// Stored date formats that use date parts inside the form.
const DATE_VALUE_TYPES = ["epoch-milliseconds", "epoch-seconds", "iso-date"];

/**
 * Manage form data, validation, and submission for form-wrapper or direct use.
 *
 * @param  {object}  options
 *     The form data, validation, and submission settings.
 * @param  {object|ref}  [options.initialData]
 *     Seed for formData. A plain object, seeded immediately, or a ref/getter,
 *     seeded once it first resolves truthy.
 * @param  {function|object}  [options.mapper]
 *     Maps initialData with a function or `{ fields, fieldTypes }` options.
 *     Overrides fieldTypes during initialisation.
 * @param  {string|number|ref|function|null}  [options.recordId]
 *     Identifies the record initialData represents. Omit for the default
 *     populate-once-forever behaviour. Provide to reseed formData from the
 *     current initialData/mapper output whenever recordId changes to a new
 *     truthy value and the form isn't dirty; if the form is dirty, the change
 *     is ignored until the caller resolves it, e.g. by waiting for the user to
 *     save or discard their changes.
 * @param  {boolean}  [options.unsavedChangesGuard=true]
 *     Whether this form should guard against losing unsaved changes: warn on
 *     tab close/refresh while dirty, and contribute to the shared dirty-form
 *     count that installUnsavedChangesGuard's router guard checks. Defaults to
 *     true. Set to false for trivial forms (e.g. a live search filter) where
 *     the guard would be unwanted noise.
 * @param  {object|ref|function}  [options.fieldTypes]
 *     Type coercion for form values on initialisation and submit, keyed by
 *     field name. Each value is one of "nullable-number" or "nullable-string".
 *     A mapper overrides initialisation behaviour.
 * @param  {object|ref|function}  [options.fieldErrors]
 *     Field-level errors managed by the caller, keyed by field name. Each value
 *     can be a single message or a list of messages.
 * @param  {object|ref|function}  [options.rules]
 *     Form-level validation rules, keyed by field name.
 * @param  {object|ref|function}  [options.schema]
 *     A whole-object Standard Schema (e.g. Zod, Valibot) validated against the
 *     full form data alongside rules. Both run together and merge into one
 *     per-field result; each issue's path[0] maps it to its field. Cross-field
 *     rules (same, required_if, different, custom) still need rules, since a
 *     whole-object schema can't express them.
 * @param  {function}  [options.onSubmit]
 *     Called with the submit-ready data once validation passes. Its returned
 *     Promise (if any) is awaited before resetting the submit button; a
 *     rejection is passed to submitErrorsCallback.
 * @param  {ref|function}  [options.onSuccess]
 *     Called with onSubmit's resolved return value and submitted form data.
 * @param  {ref|function}  [options.onError]
 *     Called with onSubmit's rejection error and submitted form data.
 * @param  {ref|function}  [options.onSettled]
 *     Called with the submit result, error, and submitted form data.
 * @param  {ref|function|null}  [options.submitErrorsCallback]
 *     Maps a rejected submit error to field errors. Return an empty value for
 *     errors the form should not handle, which are re-thrown.
 * @param  {boolean|ref|function}  [options.updatePageTitleOnError]
 *     Whether failed validation prefixes the page title with
 *     pageTitleErrorPrefix.
 * @param  {string|ref|function}  [options.pageTitleErrorPrefix]
 *     Prefix added to document.title after failed validation.
 * @param  {boolean|ref|function}  [options.readonly]
 *     Whether all form fields should be treated as readonly.
 * @param  {boolean}  [options.includeUnregisteredFields=false]
 *     Whether submit data should include retained values whose fields are not
 *     currently mounted. Form-flow uses this for its inactive screens.
 * @param  {ref}  [options.errorSummaryElement]
 *     Ref to the error summary element, focused after a failed submit. Only
 *     needed when calling handleFormSubmit directly; not required for the
 *     `form-wrapper v-bind="form"` pattern.
 * @param  {ref}  [options.generalErrorsElement]
 *     Ref to the general errors container, focused when only general errors
 *     exist. Only needed when calling handleFormSubmit directly.
 * @param  {ref}  [options.submitButtonRef]
 *     Ref to the submit button component, reset when the submit settles. Only
 *     needed when calling handleFormSubmit directly.
 *
 * @returns  {object}
 *     The form state, validation methods, and submission handlers.
 */
export function useForm({
	initialData,
	mapper,
	recordId,
	unsavedChangesGuard = true,
	fieldTypes,
	fieldErrors,
	rules,
	schema,
	onSubmit,
	onSuccess,
	onError,
	onSettled,
	submitErrorsCallback,
	updatePageTitleOnError,
	pageTitleErrorPrefix,
	readonly,
	includeUnregisteredFields = false,
	errorSummaryElement,
	generalErrorsElement,
	submitButtonRef,
}) {
	// The initial data source, resolved from a value, ref, or getter before
	// seeding the form.
	const source = computed(() => toValue(initialData));
	// Our form data.
	const formData = ref({});
	// Whether formData has been seeded at least once.
	const seeded = ref(false);
	// A snapshot of formData taken immediately after the last (re)seed,
	// compared against for isDirty.
	const baseline = ref({});
	// The value each date field was seeded with and the day it describes, so an
	// unchanged date submits its original value, time of day included.
	const seededDateValues = new Map();
	// A reference to each of our form fields once registered.
	const formFields = reactive({});
	// Whether we have any form fields registered to the form.
	const haveFormFields = computed(() => isNonEmptyObject(formFields));
	// Errors produced by the `submitErrorsCallback` from a rejected submit.
	const submitErrors = ref({});
	// Errors produced by form-level `rules`, keyed by field name.
	const formLevelErrors = ref({});
	// Overall submit result for form-wide live status feedback.
	const status = ref(null);

	// Parsed submit errors without a matching field, plus root-level rule and
	// schema errors, surfaced as general errors.
	const generalSubmitErrors = computed(() => {
		// Messages from submitted errors that have no matching field.
		const messages = [];

		for (const key in submitErrors.value) {
			if (!Object.hasOwn(submitErrors.value, key)) {
				continue;
			}

			if (Object.hasOwn(formFields, key)) {
				continue;
			}

			messages.push(...normaliseFieldErrors(submitErrors.value[key]));
		}

		messages.push(...normaliseFieldErrors(formLevelErrors.value[ROOT_ERROR_KEY]));

		return messages;
	});

	// Whether we have any general (non-field) submit errors to show.
	const haveGeneralSubmitErrors = computed(() => isNonEmptyArray(generalSubmitErrors.value));
	// The stored prefixed page title so the wrapper can restore it after a
	// successful submit.
	const prefixedPageTitle = ref(null);

	// All field errors shown in the error summary, computed from a single merge
	// point per field.
	const errorSummary = computed(() => {
		// Field errors with the IDs needed by error summary links.
		const errors = [];

		for (const fieldName in formFields) {
			if (!Object.hasOwn(formFields, fieldName)) {
				continue;
			}

			fieldErrorsFor(fieldName).forEach((message) => {
				errors.push({ fieldName, id: formFields[fieldName].id, message });
			});
		}

		return errors;
	});

	// Whether our error summary contains any errors.
	const haveErrorSummary = computed(() => isNonEmptyArray(errorSummary.value));
	// Whether a form submission is currently in progress.
	const isSubmitting = ref(false);
	// Whether child fields should be readonly, derived from the readonly prop.
	const isReadonly = computed(() => toValue(readonly));

	// Field names that are required via `required`, `accepted`, or a
	// `required_if` rule whose condition matches the current form data.
	const requiredFieldNames = computed(() => {
		// The fields whose required or accepted rule applies right now.
		const names = new Set();
		// The current values used by conditional required rules.
		const data = formData.value;
		// The current form-level rules, including reactive rules.
		const currentRules = toValue(rules);

		for (const fieldName in currentRules) {
			if (!Object.hasOwn(currentRules, fieldName)) {
				continue;
			}

			// The rules declared for this field.
			const fieldRules = currentRules[fieldName];

			if (!Array.isArray(fieldRules)) {
				continue;
			}

			for (const rule of fieldRules) {
				if (rule?.rule === "required" || rule?.rule === "accepted") {
					names.add(fieldName);

					break;
				}

				if (rule?.rule === "required_if" && data[rule.field] === rule.value) {
					names.add(fieldName);

					break;
				}
			}
		}

		return names;
	});

	// Whether formData has changed since the last (re)seed. Compares the live
	// reactive formData directly (not toRaw'd) so isEqual's internal property
	// reads go through the reactive proxy and are tracked as dependencies;
	// stripping reactivity first would hide nested edits like updateFieldValue,
	// which mutate a single property rather than reassigning formData.value.
	const isDirty = computed(() => !isEqual(formData.value, baseline.value));

	if (toValue(unsavedChangesGuard)) {
		/**
		 * Warn before leaving the page when the form has unsaved changes.
		 * Browsers show their own text regardless of `returnValue`.
		 *
		 * @param  {BeforeUnloadEvent}  event
		 *     The browser's beforeunload event.
		 */
		function handleBeforeUnload(event) {
			if (!isDirty.value) {
				return;
			}

			event.preventDefault();

			event.returnValue = "";
		}

		window.addEventListener("beforeunload", handleBeforeUnload);

		// Contribute to the shared dirty-form count that
		// installUnsavedChangesGuard's router guard checks. Flushed
		// synchronously so the count is already right when a submit handler
		// navigates in the same tick that the form becomes clean.
		watch(
			isDirty,
			(dirty) => {
				if (dirty) {
					registerDirtyForm();
				} else {
					unregisterDirtyForm();
				}
			},
			{ flush: "sync" },
		);

		// Remove this form's listener and dirty count when it unmounts.
		onUnmounted(() => {
			window.removeEventListener("beforeunload", handleBeforeUnload);

			if (isDirty.value) {
				unregisterDirtyForm();
			}
		});
	}

	// A bindable object for `v-bind="form"` on form-wrapper, packing the
	// v-model binding, rules, and submit handler into a single prop.
	// unsavedChangesGuard is included (unlike readonly/fieldTypes) because
	// form-wrapper spins up its own separate useForm instance in this pattern:
	// readonly/fieldTypes only ever affect rendering owned by that inner
	// instance regardless of what the outer instance holds, but
	// unsavedChangesGuard has a real external side effect (a beforeunload
	// listener, a shared dirty-form registry write) in both instances, so the
	// outer instance's setting must reach the inner one or an opt-out here
	// would silently only half-apply.
	const form = computed(() => ({
		modelValue: formData.value,
		/**
		 * Keep the outer form data in sync with the wrapper's model updates.
		 *
		 * @param  {object}  value
		 *     The updated form data from form-wrapper.
		 */
		"onUpdate:modelValue": (value) => {
			formData.value = value;
		},
		rules: toValue(rules),
		schema: toValue(schema),
		/**
		 * Update the outer baseline when the wrapper submits through its own
		 * form instance. That inner instance handles the submit, so this outer
		 * instance's handleFormSubmit never runs and its baseline would
		 * otherwise stay at the pre-submit values.
		 *
		 * @param  {object}  submittedData
		 *     The values submitted by form-wrapper.
		 *
		 * @throws  {unknown}
		 *     The submit error after the old baseline is restored.
		 *
		 * @returns  {Promise<unknown>}
		 *     The submit handler's result.
		 */
		onSubmit: async (submittedData) => {
			// Restore the old baseline if the submit handler rejects.
			const restoreBaseline = snapshotSubmitBaseline();

			try {
				return await onSubmit?.(submittedData);
			} catch (error) {
				restoreBaseline();

				throw error;
			}
		},
		unsavedChangesGuard: toValue(unsavedChangesGuard),
	}));

	// Whether a recordId change is waiting for initialData/source to resolve to
	// that record's data before it can reseed. Set by the recordId watcher
	// below, cleared once the source watcher acts on it: this decouples "the
	// record changed" from "the new record's data has arrived," since an async
	// source (e.g. a query keyed on recordId) may not update in the same tick.
	const awaitingReseed = ref(false);

	// Seed our form data once, when it becomes available; reseed instead if a
	// recordId change is waiting on this source update.
	watch(
		source,
		(value) => {
			if (!value || (seeded.value && !awaitingReseed.value)) {
				return;
			}

			seed(value);

			awaitingReseed.value = false;
		},
		{ immediate: true },
	);

	// If there's a unique record ID which identifies the entity this form
	// represents, and it changes, and the user hasn't changed anything in the
	// form, flag that the next source update should reseed; never reseed here
	// directly, since the source may still hold the previous record's data.
	if (recordId !== undefined) {
		// Reseed only after the new record's source data arrives.
		watch(toRef(recordId), (value, oldValue) => {
			if (!value || value === oldValue || isDirty.value) {
				return;
			}

			awaitingReseed.value = true;
		});
	}

	/**
	 * (Re)seed formData from a resolved initialData value, snapshotting the
	 * result as the new isDirty baseline and remembering each date field's
	 * original value for submit.
	 *
	 * @param  {unknown}  value
	 *     The resolved initialData value to seed from.
	 */
	function seed(value) {
		seeded.value = true;

		// The field types currently declared for the form.
		const declaredFieldTypes = toValue(fieldTypes);

		// Field types apply to seeded fields unless a mapper overrides them.
		const seededMapper =
			mapper ??
			(declaredFieldTypes && Object.keys(declaredFieldTypes).length > 0
				? { fields: Object.keys(value), fieldTypes: declaredFieldTypes }
				: undefined);

		// Mapped source values become the form data and clean baseline.
		const seededData = mapFormData(value, seededMapper);

		// A new seed replaces the dates remembered for the previous record.
		seededDateValues.clear();

		// Only dates this form converted itself have an original value to keep.
		if (!isDefined(mapper)) {
			for (const [fieldName, fieldType] of Object.entries(declaredFieldTypes ?? {})) {
				if (!DATE_VALUE_TYPES.includes(fieldType) || !Object.hasOwn(seededData, fieldName)) {
					continue;
				}

				// The seeded day, or null when the parts are empty or invalid.
				const date = toDateFromParts(seededData[fieldName]);

				if (date !== null) {
					seededDateValues.set(fieldName, { value: value[fieldName], date, fieldType });
				}
			}
		}

		formData.value = seededData;
		baseline.value = cloneFormData(toRaw(seededData));
	}

	/**
	 * Treat live form values as clean and return a callback that restores the
	 * old baseline.
	 *
	 * Snapshot before awaiting submit because the handler may navigate before
	 * it resolves, and by then a later reset is too late to stop the
	 * unsaved-changes guard blocking that navigation. A failed submit restores
	 * the old baseline so the form stays dirty and guarded.
	 *
	 * @returns  {Function}
	 *     Restores the previous baseline unless a later submit replaced it.
	 */
	function snapshotSubmitBaseline() {
		// The clean state to restore if this submit fails.
		const previousBaseline = baseline.value;

		baseline.value = cloneFormData(toRaw(formData.value));

		// Read the baseline back rather than holding on to the clone: the ref
		// hands out a reactive proxy, and only that same proxy will match on
		// the way out. If two submits overlap, the newer baseline wins and the
		// older call restores nothing.
		const ownBaseline = baseline.value;

		return () => {
			if (baseline.value === ownBaseline) {
				baseline.value = previousBaseline;
			}
		};
	}

	/**
	 * Check whether a required, accepted, or matching required_if rule applies
	 * to a field.
	 *
	 * @param  {string}  fieldName
	 *     The name of the field to check.
	 *
	 * @returns  {boolean}
	 *     Whether the field is currently required.
	 */
	function isFieldRequired(fieldName) {
		return requiredFieldNames.value.has(fieldName);
	}

	/**
	 * Allow a field to register itself with the form.
	 *
	 * @param  {object}  field
	 *     The field's identity and focus method.
	 * @param  {string}  field.name
	 *     The name of the field to register.
	 * @param  {string}  field.id
	 *     The ID of the field.
	 * @param  {function}  field.triggerFocus
	 *     A method to focus the field if required.
	 *
	 * @returns  {Promise<object>}
	 *     `hasPreviousValue`, true if form data already has a value for this
	 *     field name (e.g. from an earlier registration), and `value`, the
	 *     field's current form data value.
	 */
	async function registerField(field) {
		if (!isObject(formData.value)) {
			formData.value = {};

			await nextTick();
		}

		// Whether this field already has a retained value in form data.
		const hasPreviousValue = Object.hasOwn(formData.value, field.name);

		if (Object.hasOwn(formFields, field.name)) {
			console.error(
				"<form-wrapper>",
				`Duplicate field name <${field.name}> detected. Only one field with a given name will be represented in form data.`,
			);
		}

		formFields[field.name] = field;

		if (!Object.hasOwn(formData.value, field.name)) {
			formData.value[field.name] = null;

			if (!Object.hasOwn(baseline.value, field.name)) {
				baseline.value[field.name] = null;
			}
		}

		return { hasPreviousValue, value: formData.value[field.name] };
	}

	/**
	 * Allow a field to be removed. This does not remove any current value for
	 * that field, but the retained value is excluded from `getSubmitData()`
	 * until the field registers again.
	 *
	 * @param  {string}  fieldName
	 *     The name of the field to unregister.
	 */
	function unregisterField(fieldName) {
		if (!Object.hasOwn(formFields, fieldName)) {
			return;
		}

		delete formFields[fieldName];
	}

	/**
	 * Allow a field to update its value in the form.
	 *
	 * @param  {string}  name
	 *     The field name whose value changed.
	 * @param  {unknown}  value
	 *     The new field value.
	 */
	async function updateFieldValue(name, value) {
		formData.value[name] = value;
	}

	/**
	 * Get all error messages for a field, combining parent-owned, submit
	 * callback, and form-level rule errors with deduplication.
	 *
	 * @param  {string}  fieldName
	 *     The field whose errors should be returned.
	 *
	 * @returns  {string[]}
	 *     Distinct error messages for the field.
	 */
	function fieldErrorsFor(fieldName) {
		// Error messages already included for this field.
		const seen = new Set();

		return [
			...normaliseFieldErrors(toValue(fieldErrors)?.[fieldName]),
			...normaliseFieldErrors(submitErrors.value?.[fieldName]),
			...normaliseFieldErrors(formLevelErrors.value[fieldName]),
		].filter((message) => {
			if (seen.has(message)) {
				return false;
			}

			seen.add(message);

			return true;
		});
	}

	/**
	 * Normalise a field's error value into an array of non-empty messages.
	 *
	 * @param  {string|Array}  value
	 *     A single message or list of messages to normalise.
	 *
	 * @returns  {string[]}
	 *     The non-empty messages in the value.
	 */
	function normaliseFieldErrors(value) {
		if (isNonEmptyString(value)) {
			return [value];
		}

		if (!isNonEmptyArray(value)) {
			return [];
		}

		return value.filter((message) => isNonEmptyString(message));
	}

	/**
	 * Focus the error summary after Vue has rendered the latest errors.
	 */
	async function focusErrorSummary() {
		await nextTick();

		callComponentMethod(errorSummaryElement?.value, "focus");
	}

	/**
	 * Focus the general errors container when only general errors are present.
	 */
	async function focusGeneralErrors() {
		await nextTick();

		callComponentMethod(generalErrorsElement?.value, "focus");
	}

	/**
	 * After validation fails or a submit fails, focus the error summary when
	 * field errors are present, or the general errors container when only
	 * general errors exist.
	 */
	async function focusErrors() {
		if (haveErrorSummary.value) {
			await focusErrorSummary();
		} else if (haveGeneralSubmitErrors.value) {
			await focusGeneralErrors();
		}
	}

	/**
	 * Add the error prefix to the page title after a failed submit.
	 */
	function updatePageTitle() {
		if (!toValue(updatePageTitleOnError)) {
			return;
		}

		// The configured error prefix followed by a separating space.
		const prefix = `${toValue(pageTitleErrorPrefix)} `;

		if (document.title.startsWith(prefix)) {
			return;
		}

		prefixedPageTitle.value = `${prefix}${document.title}`;
		document.title = prefixedPageTitle.value;
	}

	/**
	 * Remove the error prefix the wrapper added. Called automatically on
	 * successful submit.
	 */
	function clearPageTitle() {
		if (!prefixedPageTitle.value) {
			return;
		}

		document.title = document.title.slice(toValue(pageTitleErrorPrefix).length + 1);
		prefixedPageTitle.value = null;
	}

	/**
	 * Validate a whole-object Standard Schema against the current form data. A
	 * Standard Schema issue's path locates the field it belongs to: path[0] is
	 * that field's name, or the segment's key when the path entry is an object.
	 * Issues without a field path use the empty string as their field name.
	 *
	 * @returns  {Promise<object>}
	 *     Schema errors grouped by field name.
	 */
	async function validateFormLevelSchema() {
		// The current schema, including one supplied through a ref or getter.
		const currentSchema = toValue(schema);

		if (!isObject(currentSchema) || !isFunction(currentSchema["~standard"]?.validate)) {
			return {};
		}

		// The schema's validation result for the current form values.
		const result = await currentSchema["~standard"].validate(formData.value);
		// Error messages grouped by their field path.
		const errors = {};

		if (!isNonEmptyArray(result?.issues)) {
			return errors;
		}

		for (const issue of result.issues) {
			// Skip an issue with no message text, regardless of its field name,
			// since it would render as a blank error.
			if (!isNonEmptyString(issue.message)) {
				continue;
			}

			// The first path entry, which identifies the field when present.
			const segment = issue.path?.[0];
			// The field name represented by the first path entry.
			const fieldName = isObject(segment) ? segment.key : segment;
			// Group an issue without a field path under the root key so it
			// appears as a form-level error.
			const normalisedFieldName = isNonEmptyString(fieldName) ? fieldName : ROOT_ERROR_KEY;

			if (!errors[normalisedFieldName]) {
				errors[normalisedFieldName] = [];
			}

			errors[normalisedFieldName].push(issue.message);
		}

		return errors;
	}

	/**
	 * Combine keyed rules and the whole-object schema into deduplicated
	 * per-field errors, with schema errors first, and store them in
	 * `formLevelErrors`. Returns nothing.
	 *
	 * Scoped validation keeps registered fields and root errors. Unscoped
	 * validation keeps every result for final multi-screen submission.
	 *
	 * @param  {Set<string>}  registeredFieldNames
	 *     Field names registered when validation started.
	 * @param  {boolean}  scoped
	 *     Whether to keep only errors for registered fields. Set false for a
	 *     multi-screen submission, when every screen has been visited.
	 */
	async function validateFormLevelRules(registeredFieldNames, scoped = true) {
		// The current rules, including reactive rule settings.
		const currentRules = toValue(rules);
		// Errors from the whole-form schema.
		const schemaErrors = await validateFormLevelSchema();

		// Errors from keyed form-level rules.
		const ruleResults = isNonEmptyObject(currentRules)
			? (await validateForm(currentRules, formData.value)).results
			: {};

		// The combined errors for each field.
		const errors = {};
		// All field names reported by either validation source.
		const fieldNames = new Set([...Object.keys(schemaErrors), ...Object.keys(ruleResults)]);

		for (const fieldName of fieldNames) {
			// A root-level rule or schema error uses the root error key.
			const isRootError = fieldName === ROOT_ERROR_KEY;

			if (scoped && !isRootError && !registeredFieldNames.has(fieldName)) {
				continue;
			}

			// Schema messages precede rule messages for this field.
			const messages = [
				...(schemaErrors[fieldName] ?? []),
				...(ruleResults[fieldName]?.errors ?? []),
			];

			// Each message appears once in the merged field errors.
			const deduped = [...new Set(messages)];

			if (isNonEmptyArray(deduped)) {
				errors[fieldName] = deduped;
			}
		}

		formLevelErrors.value = errors;
	}

	/**
	 * Handle the submit of the form, checking any provided validation, and
	 * submitting the appropriate event if validation succeeds.
	 *
	 * @param  {object}  options
	 *     Validation options. See validate() for `focus` and `scoped`.
	 */
	async function handleFormSubmit(options = {}) {
		// Whether validation permits this submission.
		const valid = await validate(options);

		if (!valid) {
			return;
		}

		await doSubmit();
	}

	/**
	 * Validate the currently registered fields without submitting the form.
	 *
	 * @param  {object}  options
	 *     Validation options.
	 * @param  {boolean}  [options.focus]
	 *     Whether to move focus to the error summary on failure.
	 * @param  {boolean}  [options.scoped]
	 *     Keep only registered field errors, plus root errors, when true. Set
	 *     false to validate every known field, rule, and schema result after
	 *     every screen has been visited.
	 *
	 * @returns  {Promise<boolean>}
	 *     Whether validation passed for the given fields.
	 */
	async function validate(options = {}) {
		// Whether to focus errors and limit validation to registered fields.
		const { focus = true, scoped = true } = options;

		submitErrors.value = {};
		formLevelErrors.value = {};

		if (!haveFormFields.value && scoped) {
			return true;
		}

		await validateFormLevelRules(new Set(Object.keys(formFields)), scoped);

		// The error summary only lists mounted fields, so this catches root
		// errors and, when unscoped, any error for a field outside the mounted
		// set.
		const haveUnsummarisedErrors = scoped
			? Object.hasOwn(formLevelErrors.value, ROOT_ERROR_KEY)
			: isNonEmptyObject(formLevelErrors.value);

		if (!haveErrorSummary.value && !haveUnsummarisedErrors) {
			return true;
		}

		resetSubmitButton();
		updatePageTitle();

		if (focus) {
			await focusErrors();
		}

		return false;
	}

	/**
	 * Get currently registered form data to submit, coerced per `fieldTypes`.
	 *
	 * @returns  {object}
	 *     A plain object of submit-ready values for registered fields.
	 */
	function getSubmitData() {
		// Form-flow can submit values from screens that are not mounted.
		const registeredData = {};

		if (isObject(formData.value)) {
			// The submitted fields include unmounted ones when requested.
			const fieldNames = includeUnregisteredFields
				? Object.keys(formData.value)
				: Object.keys(formFields);

			for (const fieldName of fieldNames) {
				if (Object.hasOwn(formData.value, fieldName)) {
					registeredData[fieldName] = formData.value[fieldName];
				}
			}
		}

		// The field types declared when the form is submitted.
		const currentFieldTypes = toValue(fieldTypes) ?? {};
		// Submit-ready values after the normal field-type conversions.
		const submittedData = normaliseForSubmit(registeredData, currentFieldTypes);

		for (const [fieldName, original] of seededDateValues) {
			// Skip unsubmitted fields and fields now declared as another type.
			if (
				!Object.hasOwn(registeredData, fieldName) ||
				currentFieldTypes[fieldName] !== original.fieldType
			) {
				continue;
			}

			// The date the field describes now, or null when it is cleared or
			// incomplete.
			const date = toDateFromParts(registeredData[fieldName]);

			if (date?.equals(original.date)) {
				submittedData[fieldName] = original.value;
			}
		}

		return submittedData;
	}

	/**
	 * Call onSubmit with the submit-ready data, tracking any returned Promise
	 * to auto-reset the submit button when the async work settles.
	 */
	async function doSubmit() {
		// The registered field values after submit-time type conversion.
		const submittedData = getSubmitData();

		status.value = null;
		isSubmitting.value = true;

		try {
			// The submit result passed back to the form lifecycle hooks.
			let result;

			// Restore the dirty baseline if the submit fails.
			const restoreBaseline = snapshotSubmitBaseline();

			try {
				result = await onSubmit?.(submittedData);
			} catch (error) {
				try {
					await handleSubmitError(error, submittedData, restoreBaseline);
				} finally {
					await unref(onSettled)?.(undefined, error, submittedData);
				}

				return;
			}

			status.value = { type: "success" };

			await unref(onSuccess)?.(result, submittedData);
			await unref(onSettled)?.(result, undefined, submittedData);

			clearPageTitle();
		} finally {
			resetSubmitButton();
		}
	}

	/**
	 * Handle a rejected submit Promise. If a `submitErrorsCallback` is provided
	 * and can map the error to field errors, surface those; otherwise re-throw.
	 *
	 * @param  {unknown}  error
	 *     The error raised by the submit handler.
	 * @param  {object}  [submittedData]
	 *     The data passed to the submit handler.
	 * @param  {Function}  [restoreBaseline]
	 *     Undoes the clean state taken at submit time, so a failed submit
	 *     leaves the form dirty.
	 *
	 * @throws  {unknown}
	 *     The submit error when no callback handles it.
	 */
	async function handleSubmitError(error, submittedData = getSubmitData(), restoreBaseline) {
		restoreBaseline?.();

		await unref(onError)?.(error, submittedData);

		// The optional callback that maps submit failures to field errors.
		const callback = unref(submitErrorsCallback);

		if (!isFunction(callback)) {
			status.value = { type: "error", message: submitErrorMessage(error) };

			throw error;
		}

		// Field errors returned by the submit error callback.
		const parsedErrors = callback(error);

		if (!isNonEmptyObject(parsedErrors)) {
			status.value = { type: "error", message: submitErrorMessage(error) };

			throw error;
		}

		submitErrors.value = parsedErrors;

		await focusErrors();
	}

	/**
	 * Reset the submit button's loading state.
	 */
	function resetSubmitButton() {
		isSubmitting.value = false;

		callComponentMethod(submitButtonRef?.value, "reset");
	}

	/**
	 * Trigger focus on the underlying form field.
	 *
	 * @param  {string}  fieldName
	 */
	function focusField(fieldName) {
		if (!Object.hasOwn(formFields, fieldName)) {
			return;
		}

		callComponentMethod(formFields[fieldName], "triggerFocus");
	}

	// Focus the summary when parent-managed field errors change.
	watch(
		() => toValue(fieldErrors),
		async () => {
			if (!isNonEmptyArray(errorSummary.value)) {
				return;
			}

			await focusErrorSummary();
		},
		{ deep: true },
	);

	return {
		form,
		formData,
		formFields,
		haveFormFields,
		submitErrors,
		formLevelErrors,
		status,
		generalSubmitErrors,
		haveGeneralSubmitErrors,
		errorSummary,
		haveErrorSummary,
		isSubmitting,
		isReadonly,
		isDirty,
		registerField,
		unregisterField,
		updateFieldValue,
		fieldErrorsFor,
		normaliseFieldErrors,
		handleFormSubmit,
		handleSubmitError,
		resetSubmitButton,
		focusField,
		isFieldRequired,
		validate,
		getSubmitData,
	};
}

/**
 * Get the message to show for an unhandled submit error.
 *
 * @param  {unknown}  error
 *     The unhandled submit error.
 *
 * @returns  {string}
 *     The error message or a generic fallback.
 */
function submitErrorMessage(error) {
	if (isNonEmptyString(error?.message)) {
		return error.message;
	}

	return "Submit failed";
}

/**
 * Normalise field values for form submission based on declared field types.
 *
 * @param  {object}  data
 *     The form data to normalise.
 * @param  {object}  fieldTypes
 *     Field type transformations keyed by field name, each value one of
 *     "nullable-number", "nullable-string", "epoch-milliseconds",
 *     "epoch-seconds", or "iso-date".
 *
 * @returns  {object}
 *     A new object with normalised values.
 */
export function normaliseForSubmit(data, fieldTypes) {
	// The form values after the declared field-type conversions.
	const result = {};

	for (const [key, value] of Object.entries(data)) {
		// The conversion requested for this field, if any.
		const fieldType = fieldTypes[key];

		if (fieldType === "nullable-number") {
			if (value === "" || !isDefined(value)) {
				result[key] = null;
			} else {
				// Invalid parsed numbers become null below.
				const number = Number(value);

				result[key] = Number.isNaN(number) ? null : number;
			}
		} else if (fieldType === "nullable-string") {
			result[key] = value === "" ? null : value;
		} else if (DATE_VALUE_TYPES.includes(fieldType)) {
			// The date the parts describe, or null when they are empty,
			// incomplete or invalid.
			const date = toDateFromParts(value);

			if (date === null) {
				result[key] = null;
			} else if (fieldType === "iso-date") {
				result[key] = date.toString();
			} else {
				// The date becomes midnight in the date helpers' configured
				// timezone, which is Europe/London unless the app changes it.
				const milliseconds = toEpochMilliseconds(date);

				result[key] =
					fieldType === "epoch-seconds" ? Math.floor(milliseconds / 1000) : milliseconds;
			}
		} else {
			result[key] = value;
		}
	}

	return result;
}
