import { toCamelCase } from "@lewishowles/helpers/string";
import { isNonEmptySlot } from "@lewishowles/helpers/vue";
import { computed, getCurrentInstance, toRefs, toValue, useSlots, watch } from "vue";

import { useForm } from "@/composables/use-form/use-form.js";

/**
 * Share form setup between hosts and dispatch direct submit listeners. Hosts
 * provide the form context and an optional empty-submit fallback.
 *
 * @param  {object}  props
 *     The host component's form props.
 * @param  {function}  emit
 *     The host component's emit function.
 * @param  {object}  [options]
 *     Extra useForm settings and a submit fallback. `isFieldPresent(name)` can
 *     limit mapped rules; without it, they apply to every field. Form-wrapper
 *     skips unmounted fields during scoped validation.
 *
 * @returns  {object}
 *     Form state, presentation flags, and generic form context for the host.
 */
export function useFormHost(props, emit, options = {}) {
	// The host instance. Reading direct submit listeners from its vnode keeps
	// the host's public API unchanged.
	const instance = getCurrentInstance();
	// Host slots control optional submit feedback and labels.
	const slots = useSlots();

	// Whether the caller explicitly supplied an initial data source.
	const haveInitialData = Object.keys(instance?.vnode.props ?? {}).some(
		(key) => toCamelCase(key) === "initialData",
	);

	// The source last used to seed this form, retained so a parent re-render or
	// changed default cannot replace a pending reload with old data.
	let lastSeedSource;
	// The starting data built from the last source.
	let lastSeed;

	// The starting data with defaults from the fields settings filled once per
	// source, plus whether the host needs to send the completed value to the
	// parent. Defaults fill only empty fields.
	const formSeed = computed(() => {
		// The supplied initial data or, when absent, the bound model.
		const source = haveInitialData ? toValue(props.initialData) : props.modelValue;

		if (lastSeed && source === lastSeedSource) {
			return lastSeed;
		}

		lastSeedSource = source;

		if (!source) {
			lastSeed = { data: source, addedDefaults: false };

			return lastSeed;
		}

		// A copy of the source keeps defaults out of the caller's object.
		const data = { ...source };

		// Whether any field was filled from its default.
		let addedDefaults = false;

		for (const [name, settings] of Object.entries(props.fields ?? {})) {
			if (Object.hasOwn(data, name) && data[name] !== undefined) {
				continue;
			}

			// The field's default, including a reactive value.
			const value = toValue(settings?.default);

			if (value !== undefined) {
				data[name] = value;
				addedDefaults = true;
			}
		}

		lastSeed = { data: addedDefaults ? data : source, addedDefaults };

		return lastSeed;
	});

	// The starting data passed to useForm, with defaults filled in, or the
	// empty source while initial data is still loading.
	const formInitialData = computed(() => formSeed.value.data);
	// The host may handle a submit without a direct listener, and form-flow may
	// decide which fields count as present for mapped rules.
	const { handleEmptySubmit, isFieldPresent, ...formOptions } = options;

	// The value type for each field, taken from the fields settings first and
	// the deprecated fieldTypes prop second.
	const fieldTypes = computed(() => {
		// The deprecated field types, overridden by the field settings below.
		const types = { ...props.fieldTypes };

		for (const [name, settings] of Object.entries(props.fields ?? {})) {
			// The field's configured value type, including a reactive setting.
			const valueType = toValue(settings?.valueType);

			if (valueType !== undefined) {
				types[name] = valueType;
			}
		}

		return types;
	});

	// The rules prop combined with each field's mapped rules. When the host
	// passes `isFieldPresent` (form-flow does), mapped rules for fields that
	// are not on the current screen are left out; form-wrapper's scoped
	// validation skips unmounted fields instead.
	const rules = computed(() => {
		// The caller's rules before mapped field rules are added.
		const combinedRules = { ...props.rules };

		for (const [name, settings] of Object.entries(props.fields ?? {})) {
			// The mapped rules for this field, including a reactive setting.
			const fieldRules = toValue(settings?.rules);

			if (fieldRules === undefined || (isFieldPresent && !isFieldPresent(name))) {
				continue;
			}

			combinedRules[name] = [...(combinedRules[name] ?? []), ...fieldRules];
		}

		return combinedRules;
	});

	// The shared form state and validation methods.
	const form = useForm({
		...toRefs(props),
		...formOptions,
		fieldTypes,
		initialData: formInitialData,
		onSubmit: callSubmitListeners,
		rules,
	});

	// An explicit form-wide status overrides submit lifecycle status.
	const formStatus = computed(() => props.status ?? form.status.value);
	// Whether a final submit label is available.
	const haveSubmitButtonLabel = computed(() => isNonEmptySlot(slots["submit-button-label"]));
	// Whether a submit errors slot is available.
	const haveSubmitErrorsSlot = computed(() => isNonEmptySlot(slots["submit-errors"]));
	// Whether the actions group has an accessible label.
	const haveActionsLabel = computed(() => isNonEmptySlot(slots["actions-label"]));

	// Context shared by form-field and form-layout consumers.
	const formContext = {
		fieldErrorsFor: form.fieldErrorsFor,
		fieldSettingsFor,
		formData: form.formData,
		registerField: form.registerField,
		unregisterField: form.unregisterField,
		updateFieldValue: form.updateFieldValue,
		isReadonly: form.isReadonly,
		isFieldRequired: form.isFieldRequired,
		isCompact: computed(() => props.compact),
	};

	/**
	 * Look up the settings that the form's fields prop holds for one field.
	 *
	 * @param  {string}  name
	 *     The field name used as the settings key.
	 *
	 * @returns  {object}
	 *     The field settings, or an empty object when none were supplied.
	 */
	function fieldSettingsFor(name) {
		return props.fields?.[name] ?? {};
	}

	// Keep the parent model in sync with the form data. A watcher never fires
	// for starting data that was ready before it existed, so send the current
	// value straight away when it came from initial data or gained a default.
	watch(form.formData, (value) => emit("update:modelValue", value), {
		deep: true,
		immediate: Boolean(formInitialData.value) && (haveInitialData || formSeed.value.addedDefaults),
	});

	return {
		...form,
		formContext,
		formInitialData,
		formStatus,
		haveSubmitButtonLabel,
		haveSubmitErrorsSlot,
		haveActionsLabel,
	};

	/**
	 * Await direct submit listeners or use the host's fallback when none exist.
	 *
	 * @param  {object}  data
	 *     The form data ready to be submitted.
	 *
	 * @returns  {unknown}
	 *     The first listener's resolved value, or the empty-submit fallback's
	 *     result when no listener is registered.
	 */
	async function callSubmitListeners(data) {
		// Direct submit listeners on the host component, if any.
		const onSubmit = instance?.vnode.props?.onSubmit;
		// Every listener that needs the same submitted data.
		const handlers = Array.isArray(onSubmit) ? onSubmit : [onSubmit].filter(Boolean);

		if (handlers.length === 0) {
			return handleEmptySubmit?.(data);
		}

		// Listener results in call order, so the first result can be returned.
		const results = await Promise.all(handlers.map((handler) => handler(data)));

		return results[0];
	}
}
