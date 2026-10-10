import { createMount } from "@lewishowles/testing/vue";
import { describe, expect, test } from "vite-plus/test";
import ImageTag from "./image-tag.vue";

// Provide an image URL for the default rendering tests.
const defaultProps = { src: "https://picsum.photos/300/300" };
// Mount the image with the default source.
const mount = createMount(ImageTag, { props: defaultProps });

describe("image-tag", () => {
	describe("Initialisation", () => {
		test("should exist as a Vue component", () => {
			const wrapper = mount();

			expect(wrapper.vm).toBeTypeOf("object");
		});
	});
});
