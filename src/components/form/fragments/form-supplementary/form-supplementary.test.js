import { createMount } from "@lewishowles/testing/vue";
import { describe, expect, test } from "vite-plus/test";
import FormSupplementary from "./form-supplementary.vue";

// The input ID used to link supplementary content in these tests.
const defaultProps = { inputId: "id-abc" };
// Mount supplementary content with the shared input ID.
const mount = createMount(FormSupplementary, { props: defaultProps });

describe("form-supplementary", () => {
	describe("Initialisation", () => {
		test("should exist as a Vue component", () => {
			const wrapper = mount();

			expect(wrapper.vm).toBeTypeOf("object");
		});
	});
});
