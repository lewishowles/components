import { createMount } from "@lewishowles/testing/vue";
import { describe, expect, test } from "vite-plus/test";
import SearchableList from "./searchable-list.vue";

// The default collection gives the list one searchable item.
const defaultProps = { data: [{ name: "Wall-E" }] };
// Mounts the list with the default collection.
const mount = createMount(SearchableList, { props: defaultProps });

describe("searchable-list", () => {
	describe("Initialisation", () => {
		test("should exist as a Vue component", () => {
			const wrapper = mount();

			expect(wrapper.vm).toBeTypeOf("object");
		});
	});
});
