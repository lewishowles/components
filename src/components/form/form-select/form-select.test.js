import { createDeepMount, createMount } from "@lewishowles/testing/vue";
import { describe, expect, test, vi } from "vite-plus/test";
import FormSelect from "./form-select.vue";

// Mount the select with shallow child stubs.
const mount = createMount(FormSelect);
// Mount the select with real child components.
const mountDeep = createDeepMount(FormSelect);

describe("form-select", () => {
	console.warn = vi.fn();

	describe("Initialisation", () => {
		test("Exists as a Vue component", () => {
			const wrapper = mount();

			expect(wrapper.vm).toBeTypeOf("object");
		});

		test.for([
			["a later option", "two", ["one", "two"]],
			["zero", 0, [1, 0]],
		])("keeps %s when an empty option is not allowed", ([, modelValue, options]) => {
			const wrapper = mountDeep({
				props: { allowEmpty: false, modelValue, options },
			});

			expect(wrapper.get("select").element.value).toBe(String(modelValue));
			expect(wrapper.emitted("update:modelValue")).toBeUndefined();
		});

		test("accepts a numeric model value without a prop type warning", () => {
			vi.mocked(console.warn).mockClear();

			mountDeep({ props: { modelValue: 0, options: [1, 0] } });

			const warnings = vi.mocked(console.warn).mock.calls.flat().join(" ");

			expect(warnings).not.toContain('Invalid prop: type check failed for prop "modelValue"');
		});

		test("emits the numeric value when selecting a number option", async () => {
			const wrapper = mountDeep({ props: { modelValue: 0, options: [1, 0] } });

			await wrapper.get("select").setValue("1");

			expect(wrapper.emitted("update:modelValue")).toEqual([[1]]);
		});

		test.for([
			["an empty value", ""],
			["an unknown value", "missing"],
		])("chooses the first option for %s when an empty option is not allowed", ([, modelValue]) => {
			const wrapper = mountDeep({
				props: { allowEmpty: false, modelValue, options: ["first", "second"] },
			});

			expect(wrapper.emitted("update:modelValue")).toEqual([["first"]]);
		});
	});

	describe("Props", () => {
		describe("options", () => {
			describe("Anything but a non-empty array or non-empty object of options results in an empty array", () => {
				test.for([
					["boolean (true)", true],
					["boolean (false)", false],
					["number (positive)", 1],
					["number (negative)", -1],
					["number (NaN)", NaN],
					["string (non-empty)", "string"],
					["string (empty)", ""],
					["array (empty)", []],
					["object (empty)", {}],
					["null", null],
					["undefined", undefined],
				])("%s", ([, input]) => {
					const wrapper = mount({ options: input });
					const vm = wrapper.vm;

					expect(vm.internalOptions).toEqual([]);
				});
			});

			test("An array of strings", () => {
				const wrapper = mount({ options: ["one", "two"] });
				const vm = wrapper.vm;

				expect(vm.internalOptions).toEqual([
					expect.objectContaining({ label: "one", value: "one" }),
					expect.objectContaining({ label: "two", value: "two" }),
				]);
			});

			test("An array of numbers", () => {
				const wrapper = mount({ options: [1, 2] });
				const vm = wrapper.vm;

				expect(vm.internalOptions).toEqual([
					expect.objectContaining({ label: 1, value: 1 }),
					expect.objectContaining({ label: 2, value: 2 }),
				]);
			});

			test("A simple object has its key value pairs converted", () => {
				const wrapper = mount({
					options: [
						{ label: "One", value: "1" },
						{ label: "Two", value: "2" },
					],
				});

				const vm = wrapper.vm;

				expect(vm.internalOptions).toEqual([
					expect.objectContaining({ label: "One", value: "1" }),
					expect.objectContaining({ label: "Two", value: "2" }),
				]);
			});

			test('An array of objects with a "label" and a "value"', () => {
				const wrapper = mount({
					options: [
						{ label: "one", value: 1 },
						{ label: "two", value: 2 },
						{ label: "three", value: 3 },
					],
				});

				const vm = wrapper.vm;

				expect(vm.internalOptions).toEqual([
					expect.objectContaining({ label: "one", value: 1 }),
					expect.objectContaining({ label: "two", value: 2 }),
					expect.objectContaining({ label: "three", value: 3 }),
				]);
			});

			test('An array of objects with defined "labelKey" and a "valueKey"', () => {
				const wrapper = mount({
					options: [
						{ sport: "Tennis", score: 1 },
						{ sport: "Curling", score: 2 },
						{ sport: "Ice Hockey", score: 3 },
					],
					labelKey: "sport",
					valueKey: "score",
				});

				const vm = wrapper.vm;

				expect(vm.internalOptions).toEqual([
					expect.objectContaining({ label: "Tennis", value: 1 }),
					expect.objectContaining({ label: "Curling", value: 2 }),
					expect.objectContaining({ label: "Ice Hockey", value: 3 }),
				]);
			});

			test("Multiple option types can be combined", () => {
				const wrapper = mount({
					options: [{ label: "one", value: 1 }, "two", 3],
				});

				const vm = wrapper.vm;

				expect(vm.internalOptions).toEqual([
					expect.objectContaining({ label: "one", value: 1 }),
					expect.objectContaining({ label: "two", value: "two" }),
					expect.objectContaining({ label: 3, value: 3 }),
				]);
			});

			test("An object not containing a `label` property is ignored", () => {
				const wrapper = mount({
					options: [
						{ key: "one", value: 1 },
						{ key: "two", value: 2 },
						{ key: "three", value: 3 },
					],
				});

				const vm = wrapper.vm;

				expect(vm.internalOptions).toEqual([]);
			});

			test("An object not containing a `value` property is ignored", () => {
				const wrapper = mount({
					options: [
						{ label: "one", score: 1 },
						{ label: "two", score: 2 },
						{ label: "three", score: 3 },
					],
				});

				const vm = wrapper.vm;

				expect(vm.internalOptions).toEqual([]);
			});

			test('An object not containing a defined "labelKey" property is ignored', () => {
				const wrapper = mount({
					options: [
						{ label: "one", score: 1 },
						{ label: "two", score: 2 },
						{ label: "three", score: 3 },
					],
					labelKey: "sport",
				});

				const vm = wrapper.vm;

				expect(vm.internalOptions).toEqual([]);
			});

			test('An object not containing a defined "valueKey" property is ignored', () => {
				const wrapper = mount({
					options: [
						{ label: "one", value: 1 },
						{ label: "two", value: 2 },
						{ label: "three", value: 3 },
					],
					valueKey: "score",
				});

				const vm = wrapper.vm;

				expect(vm.internalOptions).toEqual([]);
			});
		});
	});

	describe("Render", () => {
		test("The empty option defaults to the field label", () => {
			const wrapper = mountDeep({ slots: { default: "Favourite flavour" } });

			expect(wrapper.get('option[value=""]').text()).toBe("Favourite flavour");
		});

		test("The empty option label can be overridden", () => {
			const wrapper = mountDeep({
				slots: {
					default: "Favourite flavour",
					"empty-option-label": "Choose a flavour",
				},
			});

			expect(wrapper.get('option[value=""]').text()).toBe("Choose a flavour");
		});
	});
});
