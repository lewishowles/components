import { createMount } from "@lewishowles/testing/vue";
import { describe, expect, test } from "vite-plus/test";
import BreadcrumbItem from "./breadcrumb-item.vue";

// Give the breadcrumb a destination for default rendering tests.
const defaultProps = { href: "/" };
// Mount the item with its default destination.
const mount = createMount(BreadcrumbItem, { props: defaultProps });

describe("breadcrumb-item", () => {
	describe("Initialisation", () => {
		test("should exist as a Vue component", () => {
			const wrapper = mount();

			expect(wrapper.vm).toBeTypeOf("object");
		});
	});
});
