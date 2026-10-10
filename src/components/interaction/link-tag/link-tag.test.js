import { createMount } from "@lewishowles/testing/vue";
import { describe, expect, test } from "vite-plus/test";
import LinkTag from "./link-tag.vue";

// Give the link a destination for default rendering tests.
const defaultProps = { href: "https://howles.dev" };
// Mount the link with its default destination.
const mount = createMount(LinkTag, { props: defaultProps });

/**
 * There currently aren't any tests of significance in this suite, because the
 * component is made up of helper functions, which are individually tested, and
 * Playwright covers changes in the output for the user.
 */
describe("link-tag", () => {
	describe("Initialisation", () => {
		test("should exist as a Vue component", () => {
			const wrapper = mount();

			expect(wrapper.vm).toBeTypeOf("object");
		});
	});
});
