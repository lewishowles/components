import { createDeepMount, createMount } from "@lewishowles/testing/vue";
import { nextTick } from "vue";
import { describe, expect, test } from "vite-plus/test";
import UiButton from "@/components/interaction/ui-button/ui-button.vue";
import ExpandableText from "./expandable-text.vue";

// Mount the component with its public props.
const mount = createMount(ExpandableText);
// Render the button itself when checking the visible slot labels.
const deepMount = createDeepMount(ExpandableText, { global: { components: { UiButton } } });

describe("expandable-text", () => {
	describe("Preview", () => {
		test("keeps empty and short text unchanged", () => {
			const empty = mount({ text: "" });
			const short = mount({ text: "  Short text  ", maxLength: 10 });

			expect(empty.vm.preview).toBe("");
			expect(empty.vm.isTruncated).toBe(false);
			expect(empty.vm.visibleText).toBe("");
			expect(short.vm.preview).toBe("  Short text  ");
			expect(short.vm.isTruncated).toBe(false);
			expect(short.vm.visibleText).toBe("  Short text  ");
			expect(empty.find('[data-test="expandable-text-toggle"]').exists()).toBe(false);
			expect(short.find('[data-test="expandable-text-toggle"]').exists()).toBe(false);
		});

		test("uses 160 visible characters as the default target", () => {
			const text = `${"a".repeat(160)} extra`;
			const wrapper = mount({ text });

			expect(wrapper.vm.preview).toBe("a".repeat(160));
		});

		test("ends before a word that crosses the target", () => {
			const wrapper = mount({ text: "Hello, wonderful world", maxLength: 12 });

			expect(wrapper.vm.preview).toBe("Hello,");
		});

		test("keeps punctuation when a complete word fits", () => {
			const wrapper = mount({ text: "Hello, world again", maxLength: 7 });

			expect(wrapper.vm.preview).toBe("Hello,");
		});

		test("removes a trailing hyphenated fragment", () => {
			const hyphen = mount({ text: "A well-known example", maxLength: 7 });
			const dash = mount({ text: "A well—known example", maxLength: 7 });

			expect(hyphen.vm.preview).toBe("A");
			expect(dash.vm.preview).toBe("A");
		});

		test("removes an opening bracket left at the boundary", () => {
			const round = mount({ text: "Hello (world)", maxLength: 7 });
			const square = mount({ text: "Hello [world]", maxLength: 7 });
			const curly = mount({ text: "Hello {world}", maxLength: 7 });

			expect(round.vm.preview).toBe("Hello");
			expect(square.vm.preview).toBe("Hello");
			expect(curly.vm.preview).toBe("Hello");
		});

		test("removes an opening quote left at the boundary", () => {
			const doubleQuote = mount({ text: "Hello “world”", maxLength: 7 });
			const angleQuote = mount({ text: "Hello «world»", maxLength: 7 });

			expect(doubleQuote.vm.preview).toBe("Hello");
			expect(angleQuote.vm.preview).toBe("Hello");
		});

		test("keeps a hyphenated or bracketed ending when removing it would leave nothing", () => {
			const hyphen = mount({ text: "super-califragilistic", maxLength: 7 });
			const bracket = mount({ text: "(continued", maxLength: 1 });

			expect(hyphen.vm.preview).toBe("super-");
			expect(bracket.vm.preview).toBe("(");
		});

		test("uses the target when it already ends between words", () => {
			const wrapper = mount({ text: "Hello world", maxLength: 6 });

			expect(wrapper.vm.preview).toBe("Hello");
		});

		test("cuts a long first word at the visible character target", () => {
			const wrapper = mount({ text: "supercalifragilistic", maxLength: 5 });

			expect(wrapper.vm.preview).toBe("super");
		});

		test("does not split a joined emoji or a combining character", () => {
			const emoji = mount({ text: "👩‍👩‍👧‍👧family", maxLength: 1 });
			const accent = mount({ text: "e\u0301clair", maxLength: 1 });

			expect(emoji.vm.preview).toBe("👩‍👩‍👧‍👧");
			expect(accent.vm.preview).toBe("e\u0301");
		});

		test("ignores surrounding whitespace when deciding whether to truncate", () => {
			const short = mount({ text: "   Hi   ", maxLength: 2 });
			const long = mount({ text: "   Hello world   ", maxLength: 8 });

			expect(short.vm.preview).toBe("   Hi   ");
			expect(short.vm.isTruncated).toBe(false);
			expect(long.vm.preview).toBe("Hello");
		});
	});

	describe("Toggle", () => {
		test("shows the exact original text when expanded", async () => {
			const wrapper = mount({ text: "  Hello world again  ", maxLength: 8 });
			const toggle = wrapper.find('[data-test="expandable-text-toggle"]');

			await toggle.trigger("click");

			expect(wrapper.find('[data-test="expandable-text-text"]').element.textContent).toBe(
				"  Hello world again  ",
			);
		});

		test("collapses when the text changes", async () => {
			const wrapper = mount({ text: "Hello world again", maxLength: 8 });

			await wrapper.find('[data-test="expandable-text-toggle"]').trigger("click");
			await wrapper.setProps({ text: "Fresh text here" });
			await nextTick();

			expect(wrapper.vm.isExpanded).toBe(false);
			expect(wrapper.vm.visibleText).toBe("Fresh");
		});

		test("shows custom labels when expanding and collapsing", async () => {
			const wrapper = deepMount({
				props: { text: "Hello world again", maxLength: 8 },
				slots: {
					"show-more-label": "Read the rest",
					"show-less-label": "Show the preview",
				},
			});

			// The same button uses the matching label for each expansion state.
			const toggle = wrapper.find('[data-test="expandable-text-toggle"]');

			expect(toggle.text()).toBe("Read the rest");

			await toggle.trigger("click");

			expect(toggle.text()).toBe("Show the preview");

			await toggle.trigger("click");

			expect(toggle.text()).toBe("Read the rest");
		});
	});
});
