import { defineComponent, h, nextTick, ref, toRaw } from "vue";
import { afterEach, beforeEach, describe, expect, test, vi } from "vite-plus/test";
import { consoleSpies } from "#test/unit/setup.js";
import { hasDirtyForms } from "./dirty-forms-registry.js";
import { mount } from "@vue/test-utils";
import { normaliseForSubmit, useForm } from "./use-form.js";

/**
 * Create a form instance with the props and refs needed by the tests.
 *
 * @param  {object}  [overrides]
 *     Values to replace the default form settings.
 *
 * @returns  {object}
 *     The form state and methods under test.
 */
function createForm(overrides = {}) {
	const namedParams = {
		fieldErrors: {},
		rules: {},
		submitErrorsCallback: null,
		updatePageTitleOnError: true,
		pageTitleErrorPrefix: "Error:",
		readonly: false,
		fieldTypes: {},
		// Off by default in tests: useForm() is called directly here, outside a
		// mounted component, so onUnmounted never fires to clean up the
		// beforeunload listener and dirty-form registration. Tests for this
		// behaviour turn it on explicitly.
		unsavedChangesGuard: false,
		...overrides.props,
	};

	const form = useForm({
		initialData: overrides.initialData ?? {},
		mapper: overrides.mapper,
		recordId: overrides.recordId,
		...namedParams,
		errorSummaryElement: overrides.errorSummaryElement ?? ref(null),
		generalErrorsElement: overrides.generalErrorsElement ?? ref(null),
		submitButtonRef: overrides.submitButtonRef ?? ref(null),
	});

	return { ...form };
}

// Wrappers created via mountForm, unmounted after each unsavedChangesGuard
// test so a form left dirty doesn't leak into the shared dirty-form registry
// for later tests.
const mountedWrappers = [];

/**
 * Mount a form in a component so its unmount cleanup can be tested.
 *
 * @param  {object}  [options]
 *     The form's initial data and settings.
 * @param  {object}  [options.initialData={}]
 *     The values used to seed the form.
 * @param  {object}  [options.props={}]
 *     Additional form settings.
 *
 * @returns  {object}
 *     The mounted wrapper and form instance.
 */
function mountForm({ initialData = {}, props = {} } = {}) {
	let instance;

	const component = defineComponent({
		/**
		 * Create form state within the mounted component.
		 *
		 * @returns  {Function}
		 *     A minimal render function for the test component.
		 */
		setup() {
			instance = useForm({
				initialData,
				errorSummaryElement: ref(null),
				generalErrorsElement: ref(null),
				submitButtonRef: ref(null),
				...props,
			});

			return () => h("div");
		},
	});

	const wrapper = mount(component);

	mountedWrappers.push(wrapper);

	return { instance, wrapper };
}

/**
 * Find the registered beforeunload handler for a form test.
 *
 * @returns  {Function}
 *     The handler registered on the window.
 */
function getBeforeUnloadHandler() {
	const call = window.addEventListener.mock.calls.find(([type]) => type === "beforeunload");

	return call[1];
}

describe("useForm", () => {
	describe("Initialisation", () => {
		test("should return an object", () => {
			expect(createForm()).toBeTypeOf("object");
		});

		test("isSubmitting starts false", () => {
			const { isSubmitting } = createForm();

			expect(isSubmitting.value).toBe(false);
		});

		test("isReadonly reflects the readonly prop", () => {
			const { isReadonly } = createForm({ props: { readonly: true } });

			expect(isReadonly.value).toBe(true);
		});
	});

	describe("initialData", () => {
		test("seeds formData immediately from a plain object", () => {
			const { formData } = createForm({ initialData: { name: "Alice" } });

			expect(formData.value).toEqual({ name: "Alice" });
		});

		test("seeds formData once a ref source resolves truthy", async () => {
			const source = ref(null);
			const { formData } = createForm({ initialData: source });

			expect(formData.value).toEqual({});

			source.value = { name: "Alice" };

			await vi.waitFor(() => expect(formData.value).toEqual({ name: "Alice" }));
		});

		test("does not re-seed a ref source after the first populate", async () => {
			const source = ref({ name: "Alice" });
			const { formData } = createForm({ initialData: source });

			await vi.waitFor(() => expect(formData.value).toEqual({ name: "Alice" }));

			source.value = { name: "Bob" };

			await nextTick();

			expect(formData.value).toEqual({ name: "Alice" });
		});

		test("applies a fields/fieldTypes mapper without re-implementing useFormData", () => {
			const { formData } = createForm({
				initialData: { age: 30, extra: "ignored" },
				mapper: { fields: ["age"], fieldTypes: { age: "nullable-number" } },
			});

			expect(formData.value).toEqual({ age: "30" });
		});

		test("applies fieldTypes to all seeded fields without a mapper", () => {
			const { formData } = createForm({
				initialData: { age: 30, name: "Alice" },
				props: { fieldTypes: { age: "nullable-number" } },
			});

			expect(formData.value).toEqual({ age: "30", name: "Alice" });
		});

		test("seeds date parts before taking the clean baseline", () => {
			const { formData, isDirty } = createForm({
				initialData: { date: 1718406000000 },
				props: { fieldTypes: { date: "epoch-milliseconds" } },
			});

			expect(formData.value.date).toEqual({ day: "15", month: "6", year: "2024" });
			expect(isDirty.value).toBe(false);
		});

		test("a caller mapper overrides date seed conversion", () => {
			const { formData } = createForm({
				initialData: { date: "2024-06-15" },
				mapper: (data) => data,
				props: { fieldTypes: { date: "iso-date" } },
			});

			expect(formData.value.date).toBe("2024-06-15");
		});

		test("clones untyped nested values when fieldTypes are declared", () => {
			const initialData = {
				age: 30,
				preferences: { categories: ["news"] },
			};

			const { formData } = createForm({
				initialData,
				props: { fieldTypes: { age: "nullable-number" } },
			});

			expect(toRaw(formData.value.preferences)).not.toBe(initialData.preferences);
			expect(toRaw(formData.value.preferences.categories)).not.toBe(
				initialData.preferences.categories,
			);
		});
	});

	describe("isDirty", () => {
		test("starts false after seeding", () => {
			const { isDirty } = createForm({ initialData: { name: "Alice" } });

			expect(isDirty.value).toBe(false);
		});

		test("becomes true once formData changes from the seeded baseline", () => {
			const { formData, isDirty } = createForm({ initialData: { name: "Alice" } });

			formData.value = { name: "Bob" };

			expect(isDirty.value).toBe(true);
		});

		test("returns to false when formData matches the baseline again", () => {
			const { formData, isDirty } = createForm({ initialData: { name: "Alice" } });

			formData.value = { name: "Bob" };
			formData.value = { name: "Alice" };

			expect(isDirty.value).toBe(false);
		});

		test("becomes true when a single field is mutated in place, e.g. via updateFieldValue", async () => {
			const { formData, isDirty, updateFieldValue } = createForm({
				initialData: { name: "Alice" },
			});

			await updateFieldValue("name", "Bob");

			expect(formData.value).toEqual({ name: "Bob" });
			expect(isDirty.value).toBe(true);
		});
	});

	describe("recordId", () => {
		test("does not reseed when recordId is not provided", async () => {
			const source = ref({ name: "Alice" });
			const { formData } = createForm({ initialData: source });

			await vi.waitFor(() => expect(formData.value).toEqual({ name: "Alice" }));

			formData.value = { name: "Bob" };
			source.value = { name: "Carol" };

			await nextTick();

			expect(formData.value).toEqual({ name: "Bob" });
		});

		test("reseeds formData once recordId changes and the new record's source data arrives in the same tick", async () => {
			const source = ref({ name: "Alice" });
			const recordId = ref(1);
			const { formData, isDirty } = createForm({ initialData: source, recordId });

			await vi.waitFor(() => expect(formData.value).toEqual({ name: "Alice" }));

			recordId.value = 2;
			source.value = { name: "Bob" };

			await nextTick();

			expect(formData.value).toEqual({ name: "Bob" });
			expect(isDirty.value).toBe(false);
		});

		test("reseeds once recordId changes and the new record's source data arrives later", async () => {
			const source = ref({ name: "Alice" });
			const recordId = ref(1);
			const { formData, isDirty } = createForm({ initialData: source, recordId });

			await vi.waitFor(() => expect(formData.value).toEqual({ name: "Alice" }));

			// recordId changes first; the async source hasn't caught up yet.
			recordId.value = 2;

			await nextTick();

			expect(formData.value).toEqual({ name: "Alice" });

			// The new record's data arrives afterwards, in a later tick.
			source.value = { name: "Bob" };

			await nextTick();

			expect(formData.value).toEqual({ name: "Bob" });
			expect(isDirty.value).toBe(false);
		});

		test("does not reseed when the form is dirty", async () => {
			const source = ref({ name: "Alice" });
			const recordId = ref(1);
			const { formData } = createForm({ initialData: source, recordId });

			await vi.waitFor(() => expect(formData.value).toEqual({ name: "Alice" }));

			formData.value = { name: "Edited" };
			source.value = { name: "Bob" };
			recordId.value = 2;

			await nextTick();

			expect(formData.value).toEqual({ name: "Edited" });
		});

		test("does not reseed when recordId changes to a falsy value", async () => {
			const source = ref({ name: "Alice" });
			const recordId = ref(1);
			const { formData } = createForm({ initialData: source, recordId });

			await vi.waitFor(() => expect(formData.value).toEqual({ name: "Alice" }));

			source.value = { name: "Bob" };
			recordId.value = null;

			await nextTick();

			expect(formData.value).toEqual({ name: "Alice" });
		});
	});

	describe("unsavedChangesGuard", () => {
		beforeEach(() => {
			vi.spyOn(window, "addEventListener");
			vi.spyOn(window, "removeEventListener");
		});

		afterEach(() => {
			vi.restoreAllMocks();

			for (const wrapper of mountedWrappers.splice(0)) {
				wrapper.unmount();
			}
		});

		test("registers a beforeunload listener when enabled", () => {
			mountForm({ props: { unsavedChangesGuard: true } });

			expect(window.addEventListener).toHaveBeenCalledWith("beforeunload", expect.any(Function));
		});

		test("does not register a beforeunload listener when disabled", () => {
			mountForm({ props: { unsavedChangesGuard: false } });

			expect(window.addEventListener).not.toHaveBeenCalledWith(
				"beforeunload",
				expect.any(Function),
			);
		});

		test("removes the beforeunload listener on unmount", () => {
			const { wrapper } = mountForm({ props: { unsavedChangesGuard: true } });

			wrapper.unmount();

			expect(window.removeEventListener).toHaveBeenCalledWith("beforeunload", expect.any(Function));
		});

		test("prevents default and sets returnValue when dirty", () => {
			const { instance } = mountForm({
				initialData: { name: "Alice" },
				props: { unsavedChangesGuard: true },
			});

			instance.formData.value = { name: "Bob" };

			const handler = getBeforeUnloadHandler();
			const event = { preventDefault: vi.fn(), returnValue: undefined };

			handler(event);

			expect(event.preventDefault).toHaveBeenCalled();
		});

		test("does nothing when not dirty", () => {
			mountForm({ initialData: { name: "Alice" }, props: { unsavedChangesGuard: true } });

			const handler = getBeforeUnloadHandler();
			const event = { preventDefault: vi.fn(), returnValue: undefined };

			handler(event);

			expect(event.preventDefault).not.toHaveBeenCalled();
		});

		test("contributes to the shared dirty-form count while dirty, and stops on unmount", async () => {
			const { instance, wrapper } = mountForm({
				initialData: { name: "Alice" },
				props: { unsavedChangesGuard: true },
			});

			expect(hasDirtyForms()).toBe(false);

			instance.formData.value = { name: "Bob" };

			await nextTick();

			expect(hasDirtyForms()).toBe(true);

			wrapper.unmount();

			expect(hasDirtyForms()).toBe(false);
		});

		test("is clean during an in-flight submit", async () => {
			let formInstance;
			let resolveSubmit;

			const observed = {};

			const handler = vi.fn(() => {
				observed.isDirty = formInstance.isDirty.value;
				observed.hasDirtyForms = hasDirtyForms();

				return new Promise((resolve) => {
					resolveSubmit = resolve;
				});
			});

			({ instance: formInstance } = mountForm({
				initialData: { name: "Alice" },
				props: { onSubmit: handler, unsavedChangesGuard: true },
			}));

			await formInstance.registerField({ name: "name", id: "name-id" });
			formInstance.formData.value.name = "Bob";

			await nextTick();

			const submitPromise = formInstance.handleFormSubmit();

			await vi.waitFor(() => expect(handler).toHaveBeenCalled());

			resolveSubmit();
			await submitPromise;

			expect(observed).toEqual({ isDirty: false, hasDirtyForms: false });
		});

		test("does not contribute to the shared dirty-form count when disabled", async () => {
			const { instance } = mountForm({
				initialData: { name: "Alice" },
				props: { unsavedChangesGuard: false },
			});

			instance.formData.value = { name: "Bob" };

			await nextTick();

			expect(hasDirtyForms()).toBe(false);
		});
	});

	describe("form", () => {
		test("modelValue reflects the current formData", () => {
			const { form, formData } = createForm({ initialData: { name: "Alice" } });

			expect(form.value.modelValue).toBe(formData.value);
		});

		test("onUpdate:modelValue writes back into formData", () => {
			const { form, formData } = createForm({ initialData: { name: "Alice" } });

			form.value["onUpdate:modelValue"]({ name: "Bob" });

			expect(formData.value).toEqual({ name: "Bob" });
		});

		test("rules reflects the current rules value", () => {
			const rules = { name: [{ rule: "required" }] };
			const { form } = createForm({ props: { rules } });

			expect(form.value.rules).toBe(rules);
		});

		test("schema reflects the current schema value", () => {
			const schema = { "~standard": { validate: vi.fn() } };
			const { form } = createForm({ props: { schema } });

			expect(form.value.schema).toBe(schema);
		});

		test("onSubmit forwards to the provided onSubmit handler", async () => {
			const onSubmit = vi.fn().mockResolvedValue("saved");
			const { form } = createForm({ props: { onSubmit } });
			const submittedData = { name: "Alice" };

			await expect(form.value.onSubmit(submittedData)).resolves.toBe("saved");

			expect(onSubmit).toHaveBeenCalledWith(submittedData);
		});
	});

	describe("optional DOM refs", () => {
		test("resetSubmitButton does not throw when submitButtonRef is omitted", async () => {
			const { handleFormSubmit } = useForm({ initialData: {}, onSubmit: vi.fn() });

			await handleFormSubmit();
		});

		test("a failed submit does not throw when error refs are omitted", async () => {
			const { registerField, handleFormSubmit } = useForm({
				initialData: {},
				rules: { email: [{ rule: "required", message: "Required" }] },
				onSubmit: vi.fn(),
			});

			await registerField({ name: "email", id: "email-id" });

			await handleFormSubmit();
		});
	});

	describe("registerField", () => {
		test("adds the field to formFields", async () => {
			const { formFields, registerField } = createForm();

			await registerField({ name: "email", id: "email-id" });

			expect(formFields).toHaveProperty("email");
		});

		test("seeds a null entry in formData for a new field", async () => {
			const { formData, registerField } = createForm();

			await registerField({ name: "email", id: "email-id" });

			expect(formData.value).toHaveProperty("email", null);
		});

		test("keeps a newly registered default field clean", async () => {
			const { isDirty, registerField } = createForm();

			await registerField({ name: "email", id: "email-id" });

			expect(isDirty.value).toBe(false);
		});

		test("does not overwrite an existing formData value on register", async () => {
			const { formData, registerField } = createForm();

			formData.value = { email: "existing@example.com" };

			await registerField({ name: "email", id: "email-id" });

			expect(formData.value.email).toBe("existing@example.com");
		});

		test("logs an error for duplicate field names", async () => {
			const { registerField } = createForm();

			await registerField({ name: "email", id: "email-id" });
			await registerField({ name: "email", id: "email-id-2" });

			expect(consoleSpies.error).toHaveBeenCalledWith(
				"<form-wrapper>",
				expect.stringContaining("Duplicate field name <email>"),
			);
		});

		test("initialises formData to an object when it is not one", async () => {
			const { formData, registerField } = createForm();

			formData.value = null;

			await registerField({ name: "email", id: "email-id" });

			expect(formData.value).toBeTypeOf("object");
		});
	});

	describe("unregisterField", () => {
		test("removes the field from formFields", async () => {
			const { formFields, registerField, unregisterField } = createForm();

			await registerField({ name: "email", id: "email-id" });

			unregisterField("email");

			expect(formFields).not.toHaveProperty("email");
		});

		test("keeps form data and its baseline after unregistering", async () => {
			const { formData, isDirty, registerField, unregisterField } = createForm({
				initialData: { email: "before@example.com" },
			});

			await registerField({ name: "email", id: "email-id" });

			formData.value.email = "after@example.com";
			unregisterField("email");

			expect(formData.value.email).toBe("after@example.com");
			expect(isDirty.value).toBe(true);

			formData.value.email = "before@example.com";

			expect(isDirty.value).toBe(false);
		});

		test("removes unregistered field errors from errorSummary", async () => {
			const { errorSummary, registerField, submitErrors, unregisterField } = createForm();

			await registerField({ name: "email", id: "email-id" });

			submitErrors.value = { email: "Required" };
			unregisterField("email");

			expect(errorSummary.value).toEqual([]);
		});

		test("keeps parent-owned and submit errors surfaceable for an unregistered name", async () => {
			const { fieldErrorsFor, generalSubmitErrors, registerField, submitErrors, unregisterField } =
				createForm({ props: { fieldErrors: { email: "Parent error" } } });

			await registerField({ name: "email", id: "email-id" });

			submitErrors.value = { email: "Submit error" };
			unregisterField("email");

			expect(fieldErrorsFor("email")).toEqual(["Parent error", "Submit error"]);
			expect(generalSubmitErrors.value).toEqual(["Submit error"]);
		});

		test("does nothing for an unknown field name", () => {
			const { formFields, unregisterField } = createForm();

			expect(() => unregisterField("unknown")).not.toThrow();
			expect(formFields).toEqual({});
		});
	});

	describe("updateFieldValue", () => {
		test("updates the named field in formData", async () => {
			const { formData, registerField, updateFieldValue } = createForm();

			await registerField({ name: "email", id: "email-id" });
			await updateFieldValue("email", "user@example.com");

			expect(formData.value.email).toBe("user@example.com");
		});
	});

	describe("fieldErrorsFor", () => {
		test("returns an empty array when there are no errors", async () => {
			const { registerField, fieldErrorsFor } = createForm();

			await registerField({ name: "email", id: "email-id" });

			expect(fieldErrorsFor("email")).toEqual([]);
		});

		test("returns errors from fieldErrors prop", async () => {
			const { registerField, fieldErrorsFor } = createForm({
				props: { fieldErrors: { email: "Invalid email" } },
			});

			await registerField({ name: "email", id: "email-id" });

			expect(fieldErrorsFor("email")).toEqual(["Invalid email"]);
		});

		test("returns an array when fieldErrors prop contains a list", async () => {
			const { registerField, fieldErrorsFor } = createForm({
				props: { fieldErrors: { email: ["Too short", "Invalid format"] } },
			});

			await registerField({ name: "email", id: "email-id" });

			expect(fieldErrorsFor("email")).toEqual(["Too short", "Invalid format"]);
		});

		test("deduplicates identical messages across sources", async () => {
			const { registerField, submitErrors, fieldErrorsFor } = createForm({
				props: { fieldErrors: { email: "Required" } },
			});

			await registerField({ name: "email", id: "email-id" });

			submitErrors.value = { email: "Required" };

			expect(fieldErrorsFor("email")).toEqual(["Required"]);
		});

		test("combines distinct messages from multiple sources", async () => {
			const { registerField, submitErrors, fieldErrorsFor } = createForm({
				props: { fieldErrors: { email: "Invalid email" } },
			});

			await registerField({ name: "email", id: "email-id" });

			submitErrors.value = { email: "Already taken" };

			expect(fieldErrorsFor("email")).toEqual(["Invalid email", "Already taken"]);
		});
	});

	describe("isFieldRequired", () => {
		test("returns true when the field has a required rule", () => {
			const { isFieldRequired } = createForm({
				props: { rules: { email: [{ rule: "required" }] } },
			});

			expect(isFieldRequired("email")).toBe(true);
		});

		test("returns true when the field has an accepted rule", () => {
			const { isFieldRequired } = createForm({
				props: { rules: { terms: [{ rule: "accepted" }] } },
			});

			expect(isFieldRequired("terms")).toBe(true);
		});

		test("returns false when the field has no required rule", () => {
			const { isFieldRequired } = createForm({
				props: { rules: { email: [{ rule: "email" }] } },
			});

			expect(isFieldRequired("email")).toBe(false);
		});

		test("returns false for a field not in rules", () => {
			const { isFieldRequired } = createForm();

			expect(isFieldRequired("email")).toBe(false);
		});

		test("returns true when required_if condition is met", () => {
			const { formData, isFieldRequired } = createForm({
				props: {
					rules: {
						vatNumber: [{ rule: "required_if", field: "isVatRegistered", value: "yes" }],
					},
				},
			});

			formData.value.isVatRegistered = "yes";

			expect(isFieldRequired("vatNumber")).toBe(true);
		});

		test("returns false when required_if condition is not met", () => {
			const { formData, isFieldRequired } = createForm({
				props: {
					rules: {
						vatNumber: [{ rule: "required_if", field: "isVatRegistered", value: "yes" }],
					},
				},
			});

			formData.value.isVatRegistered = "no";

			expect(isFieldRequired("vatNumber")).toBe(false);
		});

		test("updates reactively when the dependent field changes", () => {
			const { formData, isFieldRequired } = createForm({
				props: {
					rules: {
						vatNumber: [{ rule: "required_if", field: "isVatRegistered", value: "yes" }],
					},
				},
			});

			expect(isFieldRequired("vatNumber")).toBe(false);

			formData.value.isVatRegistered = "yes";

			expect(isFieldRequired("vatNumber")).toBe(true);

			formData.value.isVatRegistered = "no";

			expect(isFieldRequired("vatNumber")).toBe(false);
		});
	});

	describe("validate", () => {
		test("returns true without validating when no fields are registered", async () => {
			const rule = vi.fn();
			const schemaValidate = vi.fn();

			const { validate } = createForm({
				props: {
					rules: { email: [rule] },
					schema: { "~standard": { validate: schemaValidate } },
				},
			});

			const result = await validate();

			expect(result).toBe(true);
			expect(rule).not.toHaveBeenCalled();
			expect(schemaValidate).not.toHaveBeenCalled();
		});

		test("passes complete form data to rules and schema when only some fields are registered", async () => {
			const rule = vi.fn().mockReturnValue(true);
			const schemaValidate = vi.fn().mockResolvedValue({});

			const { registerField, validate } = createForm({
				initialData: { email: "person@example.com", password: "secret" },
				props: {
					rules: { email: [{ rule: "custom", validate: rule }] },
					schema: { "~standard": { validate: schemaValidate } },
				},
			});

			await registerField({ name: "email", id: "email-id" });
			await validate();

			expect(rule).toHaveBeenCalledWith("person@example.com", {
				email: "person@example.com",
				password: "secret",
			});
			expect(schemaValidate).toHaveBeenCalledWith({
				email: "person@example.com",
				password: "secret",
			});
		});

		test("does not retain errors for fields that are not registered", async () => {
			const { registerField, formLevelErrors, validate } = createForm({
				initialData: { email: "person@example.com", displayName: "" },
				props: {
					rules: {
						email: [{ rule: "required", message: "Email is required" }],
						displayName: [{ rule: "required", message: "Display name is required" }],
					},
				},
			});

			await registerField({ name: "email", id: "email-id" });

			const result = await validate();

			expect(result).toBe(true);
			expect(formLevelErrors.value).toEqual({});
		});

		test("includes unregistered errors when unscoped validation is requested", async () => {
			const { formLevelErrors, registerField, validate } = createForm({
				initialData: { email: "person@example.com", displayName: "" },
				props: {
					rules: {
						email: [{ rule: "required", message: "Email is required" }],
						displayName: [{ rule: "required", message: "Display name is required" }],
					},
				},
			});

			await registerField({ name: "email", id: "email-id" });

			const result = await validate({ scoped: false });

			expect(result).toBe(false);
			expect(formLevelErrors.value).toEqual({ displayName: ["Display name is required"] });
		});

		test("returns false and resets the submit button before focusing errors", async () => {
			const focus = vi.fn();
			const reset = vi.fn();

			const { registerField, isSubmitting, validate } = createForm({
				props: { rules: { email: [{ rule: "required", message: "Email is required" }] } },
				errorSummaryElement: ref({ focus }),
				submitButtonRef: ref({ reset }),
			});

			await registerField({ name: "email", id: "email-id" });
			isSubmitting.value = true;

			const result = await validate();

			expect(result).toBe(false);
			expect(isSubmitting.value).toBe(false);
			expect(reset).toHaveBeenCalledOnce();
			expect(focus).toHaveBeenCalledOnce();
		});
	});

	describe("errorSummary", () => {
		test("is empty when no fields are registered", () => {
			const { errorSummary } = createForm();

			expect(errorSummary.value).toEqual([]);
		});

		test("includes an entry for each field error", async () => {
			const { registerField, submitErrors, errorSummary } = createForm();

			await registerField({ name: "email", id: "email-id" });

			submitErrors.value = { email: "Required" };

			expect(errorSummary.value).toEqual([
				{ fieldName: "email", id: "email-id", message: "Required" },
			]);
		});
	});

	describe("generalSubmitErrors", () => {
		test("surfaces errors for keys that do not match a registered field", async () => {
			const { registerField, submitErrors, generalSubmitErrors } = createForm();

			await registerField({ name: "email", id: "email-id" });

			submitErrors.value = { form: "Something went wrong" };

			expect(generalSubmitErrors.value).toEqual(["Something went wrong"]);
		});

		test("does not include errors for registered fields", async () => {
			const { registerField, submitErrors, generalSubmitErrors } = createForm();

			await registerField({ name: "email", id: "email-id" });

			submitErrors.value = { email: "Required" };

			expect(generalSubmitErrors.value).toEqual([]);
		});
	});

	describe("resetSubmitButton", () => {
		test("sets isSubmitting to false", () => {
			const { isSubmitting, resetSubmitButton } = createForm();

			isSubmitting.value = true;
			resetSubmitButton();

			expect(isSubmitting.value).toBe(false);
		});
	});

	describe("handleFormSubmit", () => {
		test("clears the dirty state after a successful submit", async () => {
			const handler = vi.fn().mockResolvedValue(undefined);

			const { formData, handleFormSubmit, isDirty, registerField } = createForm({
				initialData: { name: "Alice" },
				props: { onSubmit: handler },
			});

			await registerField({ name: "name", id: "name-id" });
			formData.value.name = "Bob";

			await handleFormSubmit();

			expect(isDirty.value).toBe(false);
		});

		test("clears the dirty state when initial data includes an unregistered key", async () => {
			const handler = vi.fn().mockResolvedValue(undefined);

			const { formData, handleFormSubmit, isDirty, registerField } = createForm({
				initialData: { id: 1, name: "Alice" },
				props: { onSubmit: handler },
			});

			await registerField({ name: "name", id: "name-id" });
			formData.value.name = "Bob";

			await handleFormSubmit();

			expect(isDirty.value).toBe(false);
		});

		test("clears the dirty state when nullable-number submission coerces a string", async () => {
			const handler = vi.fn().mockResolvedValue(undefined);

			const { formData, handleFormSubmit, isDirty, registerField } = createForm({
				initialData: { age: 30 },
				props: { fieldTypes: { age: "nullable-number" }, onSubmit: handler },
			});

			await registerField({ name: "age", id: "age-id" });
			formData.value.age = "31";

			await handleFormSubmit();

			expect(isDirty.value).toBe(false);
		});

		test("keeps the dirty state after a failing submit", async () => {
			const error = new Error("Server error");
			const handler = vi.fn().mockRejectedValue(error);

			const { formData, handleFormSubmit, isDirty, registerField } = createForm({
				initialData: { name: "Alice" },
				props: { onSubmit: handler },
			});

			await registerField({ name: "name", id: "name-id" });
			formData.value.name = "Bob";

			await expect(handleFormSubmit()).rejects.toThrow(error);

			expect(isDirty.value).toBe(true);
		});

		test("keeps the dirty state when submitErrorsCallback handles a failure", async () => {
			const handler = vi.fn().mockRejectedValue(new Error("Server error"));

			const { formData, handleFormSubmit, isDirty, registerField } = createForm({
				initialData: { name: "Alice" },
				props: {
					onSubmit: handler,
					submitErrorsCallback: () => ({ name: "That name is taken" }),
				},
			});

			await registerField({ name: "name", id: "name-id" });
			formData.value.name = "Bob";

			await handleFormSubmit();

			expect(isDirty.value).toBe(true);
		});

		test("does not restore an older baseline over a newer overlapping submit", async () => {
			const pendingSubmits = [];

			const handler = vi.fn(
				() =>
					new Promise((resolve, reject) => {
						pendingSubmits.push({ reject, resolve });
					}),
			);

			const { formData, handleFormSubmit, isDirty, registerField } = createForm({
				initialData: { name: "Alice" },
				props: { onSubmit: handler },
			});

			await registerField({ name: "name", id: "name-id" });
			formData.value.name = "Bob";

			const firstSubmit = handleFormSubmit();

			await vi.waitFor(() => expect(handler).toHaveBeenCalledOnce());

			formData.value.name = "Carol";

			const secondSubmit = handleFormSubmit();

			await vi.waitFor(() => expect(handler).toHaveBeenCalledTimes(2));

			pendingSubmits[0].reject(new Error("First submit failed"));
			await expect(firstSubmit).rejects.toThrow("First submit failed");

			pendingSubmits[1].resolve();
			await secondSubmit;

			expect(isDirty.value).toBe(false);
		});

		test("calls the onSubmit handler when there are no registered fields", async () => {
			const handler = vi.fn().mockResolvedValue(undefined);
			const { handleFormSubmit } = createForm({ props: { onSubmit: handler } });

			await handleFormSubmit();

			expect(handler).toHaveBeenCalled();
		});

		test("calls the onSubmit handler with data coerced per fieldTypes", async () => {
			const handler = vi.fn().mockResolvedValue(undefined);

			const { formData, handleFormSubmit, registerField } = createForm({
				props: { onSubmit: handler, fieldTypes: { age: "nullable-number" } },
			});

			await registerField({ name: "age", id: "age-id" });

			formData.value.age = "";

			await handleFormSubmit();

			expect(handler).toHaveBeenCalledWith({ age: null });
		});

		test("calls onSuccess with the submit result and submitted data", async () => {
			const onSuccess = vi.fn();
			const handler = vi.fn().mockResolvedValue({ id: 12 });

			const { formData, handleFormSubmit, registerField } = createForm({
				props: {
					fieldTypes: { age: "nullable-number" },
					onSubmit: handler,
					onSuccess,
				},
			});

			await registerField({ name: "age", id: "age-id" });

			formData.value = { age: "30" };

			await handleFormSubmit();

			expect(onSuccess).toHaveBeenCalledWith({ id: 12 }, { age: 30 });
		});

		test("calls a ref-wrapped onSuccess, as form-wrapper's toRefs(props) produces", async () => {
			const onSuccess = vi.fn();
			const handler = vi.fn().mockResolvedValue({ id: 12 });

			const { handleFormSubmit } = createForm({
				props: { onSubmit: handler, onSuccess: ref(onSuccess) },
			});

			await handleFormSubmit();

			expect(onSuccess).toHaveBeenCalledWith({ id: 12 }, {});
		});

		test("calls onError with the submit error and submitted data", async () => {
			const error = new Error("Server error");
			const onError = vi.fn();
			const handler = vi.fn().mockRejectedValue(error);

			const { formData, handleFormSubmit, registerField } = createForm({
				props: {
					fieldTypes: { age: "nullable-number" },
					onError,
					onSubmit: handler,
				},
			});

			await registerField({ name: "age", id: "age-id" });

			formData.value = { age: "30" };

			await expect(handleFormSubmit()).rejects.toThrow(error);

			expect(onError).toHaveBeenCalledWith(error, { age: 30 });
		});

		test("calls onSettled with the result on success", async () => {
			const onSettled = vi.fn();
			const handler = vi.fn().mockResolvedValue("saved");

			const { formData, handleFormSubmit, registerField } = createForm({
				props: {
					fieldTypes: { age: "nullable-number" },
					onSettled,
					onSubmit: handler,
				},
			});

			await registerField({ name: "age", id: "age-id" });

			formData.value = { age: "30" };

			await handleFormSubmit();

			expect(onSettled).toHaveBeenCalledWith("saved", undefined, { age: 30 });
		});

		test("calls onSettled with the error on failure", async () => {
			const error = new Error("Server error");
			const onSettled = vi.fn();
			const handler = vi.fn().mockRejectedValue(error);

			const { formData, handleFormSubmit, registerField } = createForm({
				props: {
					fieldTypes: { age: "nullable-number" },
					onSettled,
					onSubmit: handler,
				},
			});

			await registerField({ name: "age", id: "age-id" });

			formData.value = { age: "30" };

			await expect(handleFormSubmit()).rejects.toThrow(error);

			expect(onSettled).toHaveBeenCalledWith(undefined, error, { age: 30 });
		});

		test("sets status to success after a successful submit", async () => {
			const handler = vi.fn().mockResolvedValue(undefined);
			const { handleFormSubmit, status } = createForm({ props: { onSubmit: handler } });

			await handleFormSubmit();

			expect(status.value).toEqual({ type: "success" });
		});

		test("sets status to error when a submit error is unhandled", async () => {
			const error = new Error("Server error");
			const handler = vi.fn().mockRejectedValue(error);
			const { handleFormSubmit, status } = createForm({ props: { onSubmit: handler } });

			await expect(handleFormSubmit()).rejects.toThrow(error);

			expect(status.value).toEqual({ type: "error", message: "Server error" });
		});

		test("does not set error status when submitErrorsCallback handles the error", async () => {
			const error = new Error("Server error");
			const handler = vi.fn().mockRejectedValue(error);

			const { handleFormSubmit, status } = createForm({
				props: {
					onSubmit: handler,
					submitErrorsCallback: () => ({ email: "That email is taken" }),
				},
			});

			await handleFormSubmit();

			expect(status.value).toBeNull();
		});

		test("clears status at the start of the next submit", async () => {
			const handler = vi
				.fn()
				.mockRejectedValueOnce(new Error("Server error"))
				.mockImplementationOnce(() => {
					expect(status.value).toBeNull();

					return "saved";
				});

			const { handleFormSubmit, status } = createForm({ props: { onSubmit: handler } });

			await expect(handleFormSubmit()).rejects.toThrow("Server error");

			expect(status.value).toEqual({ type: "error", message: "Server error" });

			await handleFormSubmit();

			expect(status.value).toEqual({ type: "success" });
		});

		test("clears formLevelErrors from a previous submit before re-validating", async () => {
			const { registerField, formLevelErrors, handleFormSubmit } = createForm({
				props: { rules: { email: [{ rule: "required" }] } },
			});

			await registerField({ name: "email", id: "email-id" });

			formLevelErrors.value = { email: ["Required"] };

			await handleFormSubmit();

			// The form clears old errors at the start of each submit attempt.
			expect(formLevelErrors.value).not.toEqual({ email: ["Required"] });
		});

		test("clears submitErrors and formLevelErrors at the start of each submit", async () => {
			const { submitErrors, formLevelErrors, handleFormSubmit } = createForm();

			submitErrors.value = { email: "Old error" };
			formLevelErrors.value = { email: ["Old rule error"] };

			await handleFormSubmit();

			expect(submitErrors.value).toEqual({});
			expect(formLevelErrors.value).toEqual({});
		});
	});

	describe("schema-as-rules", () => {
		/**
		 * Create a schema that reports the supplied validation issues.
		 *
		 * @param  {object[]}  issues
		 *     The validation issues to return.
		 *
		 * @returns  {object}
		 *     A Standard Schema test double.
		 */
		function makeSchema(issues) {
			return {
				"~standard": {
					validate: vi.fn().mockResolvedValue(issues?.length ? { issues } : {}),
				},
			};
		}

		test("maps a schema issue's path[0] to its field", async () => {
			const schema = makeSchema([{ message: "Required", path: ["email"] }]);

			const { registerField, formLevelErrors, handleFormSubmit } = createForm({
				props: { schema },
			});

			await registerField({ name: "email", id: "email-id" });
			await handleFormSubmit();

			expect(formLevelErrors.value).toEqual({ email: ["Required"] });
		});

		test("retains a schema issue without a path as a root error", async () => {
			const schema = makeSchema([{ message: "The form is invalid", path: [] }]);

			const { formLevelErrors, registerField, validate } = createForm({
				props: { schema },
			});

			await registerField({ name: "email", id: "email-id" });

			const result = await validate();

			expect(result).toBe(false);
			expect(formLevelErrors.value).toEqual({ "": ["The form is invalid"] });
		});

		test("surfaces a root schema issue as a general submit error", async () => {
			const schema = makeSchema([{ message: "The form is invalid", path: [] }]);

			const { generalSubmitErrors, haveGeneralSubmitErrors, registerField, validate } = createForm({
				props: { schema },
			});

			await registerField({ name: "email", id: "email-id" });
			await validate();

			expect(generalSubmitErrors.value).toEqual(["The form is invalid"]);
			expect(haveGeneralSubmitErrors.value).toBe(true);
		});

		test("runs schema and keyed rules together, merging into one per-field result", async () => {
			const schema = makeSchema([{ message: "Invalid format", path: ["email"] }]);

			const { registerField, formLevelErrors, handleFormSubmit } = createForm({
				props: {
					schema,
					rules: { email: [{ rule: "required", message: "Required" }] },
				},
			});

			await registerField({ name: "email", id: "email-id" });
			await handleFormSubmit();

			expect(formLevelErrors.value).toEqual({ email: ["Invalid format", "Required"] });
		});

		test("deduplicates identical messages between schema and rules", async () => {
			const schema = makeSchema([{ message: "Required", path: ["email"] }]);

			const { registerField, formLevelErrors, handleFormSubmit } = createForm({
				props: {
					schema,
					rules: { email: [{ rule: "required", message: "Required" }] },
				},
			});

			await registerField({ name: "email", id: "email-id" });
			await handleFormSubmit();

			expect(formLevelErrors.value).toEqual({ email: ["Required"] });
		});

		test("a field is invalid if only the schema reports an issue", async () => {
			const schema = makeSchema([{ message: "Required", path: ["email"] }]);

			const { registerField, haveErrorSummary, handleFormSubmit } = createForm({
				props: { schema },
			});

			await registerField({ name: "email", id: "email-id" });
			await handleFormSubmit();

			expect(haveErrorSummary.value).toBe(true);
		});

		test("ignores a schema value that isn't a Standard Schema", async () => {
			const { registerField, formLevelErrors, handleFormSubmit } = createForm({
				props: { schema: { not: "a schema" } },
			});

			await registerField({ name: "email", id: "email-id" });
			await handleFormSubmit();

			expect(formLevelErrors.value).toEqual({});
		});

		test("ignores a schema-shaped value whose validate isn't callable", async () => {
			const { registerField, formLevelErrors, handleFormSubmit } = createForm({
				props: { schema: { "~standard": {} } },
			});

			await registerField({ name: "email", id: "email-id" });
			await expect(handleFormSubmit()).resolves.not.toThrow();

			expect(formLevelErrors.value).toEqual({});
		});
	});

	describe("handleSubmitError", () => {
		test("maps a rejected error to a registered field", async () => {
			const { registerField, handleSubmitError, errorSummary } = createForm({
				props: { submitErrorsCallback: () => ({ email: "That email is taken" }) },
			});

			await registerField({ name: "email", id: "email-id" });
			await handleSubmitError(new Error("Request failed"));

			expect(errorSummary.value).toEqual([
				{ fieldName: "email", id: "email-id", message: "That email is taken" },
			]);
		});

		test("normalises a list of messages for a field", async () => {
			const { registerField, handleSubmitError, errorSummary } = createForm({
				props: { submitErrorsCallback: () => ({ name: ["Too short", "Required"] }) },
			});

			await registerField({ name: "name", id: "name-id" });
			await handleSubmitError(new Error("Request failed"));

			expect(errorSummary.value).toEqual([
				{ fieldName: "name", id: "name-id", message: "Too short" },
				{ fieldName: "name", id: "name-id", message: "Required" },
			]);
		});

		test("surfaces errors for unknown fields as general errors", async () => {
			const { handleSubmitError, generalSubmitErrors, errorSummary } = createForm({
				props: { submitErrorsCallback: () => ({ form: "Something went wrong" }) },
			});

			await handleSubmitError(new Error("Request failed"));

			expect(generalSubmitErrors.value).toEqual(["Something went wrong"]);
			expect(errorSummary.value).toEqual([]);
		});

		test("re-throws when the adapter returns nothing mappable", async () => {
			const error = new Error("Server error");

			const { handleSubmitError, generalSubmitErrors } = createForm({
				props: { submitErrorsCallback: () => null },
			});

			await expect(handleSubmitError(error)).rejects.toThrow(error);

			expect(generalSubmitErrors.value).toEqual([]);
		});

		test("re-throws when no submitErrorsCallback is provided", async () => {
			const error = new Error("Server error");
			const { handleSubmitError } = createForm();

			await expect(handleSubmitError(error)).rejects.toThrow(error);
		});

		test("combines parent-owned and adapter errors for the same field", async () => {
			const { registerField, handleSubmitError, fieldErrorsFor } = createForm({
				props: {
					fieldErrors: { email: "Parent error" },
					submitErrorsCallback: () => ({ email: "API error" }),
				},
			});

			await registerField({ name: "email", id: "email-id" });
			await handleSubmitError(new Error("Request failed"));

			expect(fieldErrorsFor("email")).toEqual(["Parent error", "API error"]);
		});

		test("deduplicates identical messages from parent-owned and adapter sources", async () => {
			const { registerField, handleSubmitError, fieldErrorsFor } = createForm({
				props: {
					fieldErrors: { email: "Already taken" },
					submitErrorsCallback: () => ({ email: "Already taken" }),
				},
			});

			await registerField({ name: "email", id: "email-id" });
			await handleSubmitError(new Error("Request failed"));

			expect(fieldErrorsFor("email")).toEqual(["Already taken"]);
		});
	});

	describe("focusField", () => {
		test("calls triggerFocus on a registered field", async () => {
			const triggerFocus = vi.fn();
			const { registerField, focusField } = createForm();

			await registerField({ name: "email", id: "email-id", triggerFocus });

			focusField("email");

			expect(triggerFocus).toHaveBeenCalled();
		});

		test("does nothing for an unregistered field name", () => {
			const { focusField } = createForm();

			expect(() => focusField("unknown")).not.toThrow();
		});
	});

	describe("getSubmitData", () => {
		test("returns registered formData unchanged when no fieldTypes are declared", async () => {
			const { formData, getSubmitData, registerField } = createForm();

			await registerField({ name: "name", id: "name-id" });

			formData.value = { name: "Alice" };

			expect(getSubmitData()).toEqual({ name: "Alice" });
		});

		test("excludes unregistered values and restores them when the field re-registers", async () => {
			const { formData, getSubmitData, registerField, unregisterField } = createForm({
				initialData: { email: "before@example.com", name: "Alice" },
			});

			await registerField({ name: "email", id: "email-id" });
			await registerField({ name: "name", id: "name-id" });

			formData.value.email = "after@example.com";
			unregisterField("email");

			expect(formData.value).toEqual({ email: "after@example.com", name: "Alice" });
			expect(getSubmitData()).toEqual({ name: "Alice" });

			await registerField({ name: "email", id: "email-id" });

			expect(getSubmitData()).toEqual({ email: "after@example.com", name: "Alice" });
		});

		test("includes retained values when unregistered fields are allowed", async () => {
			const { formData, getSubmitData, registerField, unregisterField } = createForm({
				initialData: { email: "before@example.com", name: "Alice" },
				props: { includeUnregisteredFields: true },
			});

			await registerField({ name: "email", id: "email-id" });
			await registerField({ name: "name", id: "name-id" });
			unregisterField("email");

			expect(formData.value).toEqual({ email: "before@example.com", name: "Alice" });
			expect(getSubmitData()).toEqual({ email: "before@example.com", name: "Alice" });
		});

		test("coerces registered fields per the fieldTypes prop", async () => {
			const { formData, getSubmitData, registerField } = createForm({
				props: { fieldTypes: { age: "nullable-number", notes: "nullable-string" } },
			});

			await registerField({ name: "age", id: "age-id" });
			await registerField({ name: "notes", id: "notes-id" });

			formData.value = { age: "", notes: "" };

			expect(getSubmitData()).toEqual({ age: null, notes: null });
		});
	});
});

describe("Seeded date values", () => {
	// The stored timestamp is 14:30 on 15 June in the configured timezone.
	const timestamp = Date.parse("2024-06-15T13:30:00Z");
	// The date field represents the same day for each stored format.
	const juneDate = { day: "15", month: "6", year: "2024" };

	for (const [fieldType, originalValue] of [
		["epoch-milliseconds", timestamp],
		["epoch-seconds", timestamp / 1000],
		["iso-date", "2024-06-15"],
	]) {
		test(`${fieldType} submits the original value when the date is unchanged`, async () => {
			const { formData, getSubmitData, isDirty, registerField } = createForm({
				initialData: { date: originalValue },
				props: { fieldTypes: { date: fieldType } },
			});

			await registerField({ name: "date", id: "date-id" });

			expect(formData.value.date).toEqual(juneDate);
			expect(isDirty.value).toBe(false);
			expect(getSubmitData()).toEqual({ date: originalValue });
		});
	}

	test("submits the original value after retyping the same day", async () => {
		const { formData, getSubmitData, registerField } = createForm({
			initialData: { date: timestamp },
			props: { fieldTypes: { date: "epoch-milliseconds" } },
		});

		await registerField({ name: "date", id: "date-id" });

		formData.value.date = { day: "15", month: "06", year: "2024" };

		expect(getSubmitData()).toEqual({ date: timestamp });
	});

	test("submits the new type's format when the field type changes after seeding", async () => {
		// The form's declared value type can change after it is seeded.
		const fieldTypes = ref({ date: "epoch-milliseconds" });

		const { getSubmitData, registerField } = createForm({
			initialData: { date: timestamp },
			props: { fieldTypes },
		});

		await registerField({ name: "date", id: "date-id" });

		fieldTypes.value = { date: "iso-date" };

		expect(getSubmitData()).toEqual({ date: "2024-06-15" });
	});

	test("submits midnight for a changed date and null for a cleared date", async () => {
		const { formData, getSubmitData, registerField } = createForm({
			initialData: { date: timestamp },
			props: { fieldTypes: { date: "epoch-milliseconds" } },
		});

		await registerField({ name: "date", id: "date-id" });

		formData.value.date = { day: "16", month: "6", year: "2024" };

		expect(getSubmitData()).toEqual({ date: Date.parse("2024-06-15T23:00:00Z") });

		formData.value.date = { day: "", month: "", year: "" };

		expect(getSubmitData()).toEqual({ date: null });
	});

	test("replaces the original value when a clean form is reseeded", async () => {
		// The record the form is seeded from.
		const source = ref({ date: timestamp });
		// The identity of the record being edited.
		const recordId = ref(1);

		const { formData, getSubmitData, isDirty, registerField } = createForm({
			initialData: source,
			recordId,
			props: { fieldTypes: { date: "epoch-milliseconds" } },
		});

		await registerField({ name: "date", id: "date-id" });

		// The next record has the same day but a different stored time.
		const nextTimestamp = Date.parse("2024-06-15T16:00:00Z");

		recordId.value = 2;

		await nextTick();

		source.value = { date: nextTimestamp };

		await nextTick();

		expect(formData.value.date).toEqual(juneDate);
		expect(isDirty.value).toBe(false);
		expect(getSubmitData()).toEqual({ date: nextTimestamp });
	});

	test("submits midnight when a caller mapper seeds the date", async () => {
		const { getSubmitData, registerField } = createForm({
			initialData: { date: timestamp },
			mapper: () => ({ date: juneDate }),
			props: { fieldTypes: { date: "epoch-milliseconds" } },
		});

		await registerField({ name: "date", id: "date-id" });

		expect(getSubmitData()).toEqual({ date: Date.parse("2024-06-14T23:00:00Z") });
	});
});

describe("normaliseForSubmit", () => {
	// The parts the date field holds for 15 June 2024.
	const juneDate = { day: "15", month: "6", year: "2024" };

	test("epoch-milliseconds submits midnight in the configured timezone", () => {
		expect(normaliseForSubmit({ date: juneDate }, { date: "epoch-milliseconds" })).toEqual({
			date: 1718406000000,
		});
	});

	test("epoch-seconds submits midnight in the configured timezone as whole seconds", () => {
		expect(normaliseForSubmit({ date: juneDate }, { date: "epoch-seconds" })).toEqual({
			date: 1718406000,
		});
	});

	test("iso-date submits a date string", () => {
		expect(normaliseForSubmit({ date: juneDate }, { date: "iso-date" })).toEqual({
			date: "2024-06-15",
		});
	});

	for (const fieldType of ["epoch-milliseconds", "epoch-seconds", "iso-date"]) {
		for (const value of [
			null,
			undefined,
			"",
			{ day: "", month: "", year: "" },
			{ day: "15", month: "", year: "2024" },
			{ day: "30", month: "2", year: "2024" },
		]) {
			test(`${fieldType} submits null for empty or invalid parts: ${JSON.stringify(value)}`, () => {
				expect(normaliseForSubmit({ date: value }, { date: fieldType })).toEqual({
					date: null,
				});
			});
		}
	}

	test("nullable-number converts an empty string to null", () => {
		expect(normaliseForSubmit({ age: "" }, { age: "nullable-number" })).toEqual({ age: null });
	});

	test("nullable-number converts null to null", () => {
		expect(normaliseForSubmit({ age: null }, { age: "nullable-number" })).toEqual({ age: null });
	});

	test("nullable-number converts undefined to null", () => {
		expect(normaliseForSubmit({ age: undefined }, { age: "nullable-number" })).toEqual({
			age: null,
		});
	});

	test("nullable-number converts a numeric string to a number", () => {
		expect(normaliseForSubmit({ age: "30" }, { age: "nullable-number" })).toEqual({ age: 30 });
	});

	test("nullable-number converts a non-numeric string to null", () => {
		expect(normaliseForSubmit({ age: "abc" }, { age: "nullable-number" })).toEqual({ age: null });
	});

	test("nullable-string converts an empty string to null", () => {
		expect(normaliseForSubmit({ notes: "" }, { notes: "nullable-string" })).toEqual({
			notes: null,
		});
	});

	test("nullable-string keeps a real string value as-is", () => {
		expect(normaliseForSubmit({ notes: "Some notes" }, { notes: "nullable-string" })).toEqual({
			notes: "Some notes",
		});
	});

	test("fields without a listed type pass through unchanged", () => {
		expect(
			normaliseForSubmit({ name: "Alice", age: "30", notes: "" }, { age: "nullable-number" }),
		).toEqual({
			name: "Alice",
			age: 30,
			notes: "",
		});
	});
});
