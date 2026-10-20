<template>
	<span data-component="expandable-text" data-test="expandable-text">
		<span data-part="text" data-test="expandable-text-text">{{ visibleText }}</span>
		<template v-if="isTruncated">
			{{ " " }}
			<ui-button
				class="link"
				:aria-expanded="isExpanded"
				data-part="toggle"
				data-test="expandable-text-toggle"
				@click="isExpanded = !isExpanded"
			>
				<slot v-if="isExpanded" name="show-less-label">Show less</slot>
				<slot v-else name="show-more-label">Show more</slot>
			</ui-button>
		</template>
	</span>
</template>

<script setup>
/**
 * Shows a preview of plain text, with a button that reveals the full text and
 * collapses it again.
 */
import { computed, ref, watch } from "vue";

// The public settings used to render this component.
const props = defineProps({
	/**
	 * The plain text to display.
	 */
	text: {
		type: String,
		default: "",
	},
	/**
	 * The target number of visible characters in the preview.
	 */
	maxLength: {
		type: Number,
		default: 160,
		validator: (value) => Number.isInteger(value) && value > 0,
	},
});

// Whether the full text is showing. Each new text value starts collapsed.
const isExpanded = ref(false);
// Splits text into characters as people see them, so the preview never
// cuts an emoji or an accented letter in half.
const characterSegmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
// Splits text into words, so the preview can end after a whole word.
const wordSegmenter = new Intl.Segmenter(undefined, { granularity: "word" });
// Matches a preview that ends in a hyphenated fragment such as "well-",
// or in an opening bracket or quote, together with the whitespace before it.
const unfinishedEnding = /(?:\s*\S+\p{Pd}|\s*[\p{Ps}\p{Pi}])$/u;

// The text shown while collapsed: the original text when it fits, or a
// shortened preview when it does not.
const preview = computed(() => {
	// Surrounding whitespace does not count towards the preview, so it
	// cannot make short text look long.
	const trimmedText = props.text.trim();
	// The text as user-visible characters, which can differ from its
	// JavaScript string length.
	const characters = Array.from(characterSegmenter.segment(trimmedText), ({ segment }) => segment);

	if (characters.length <= props.maxLength) {
		return props.text;
	}

	// The first maxLength visible characters. The preview uses these when
	// they already end between words, or when the first word is longer
	// than the limit.
	const target = characters.slice(0, props.maxLength).join("");

	// Whether at least one whole word ends inside the target.
	let hasWholeWord = false;
	// Where the preview ends in the trimmed text.
	let previewEnd = target.length;

	for (const part of wordSegmenter.segment(trimmedText)) {
		if (part.index >= target.length) {
			break;
		}

		if (!part.isWordLike) {
			continue;
		}

		// Whether this word runs past the end of the target.
		const isCutOff = part.index + part.segment.length > target.length;

		if (isCutOff && hasWholeWord) {
			previewEnd = part.index;

			break;
		}

		if (isCutOff) {
			break;
		}

		hasWholeWord = true;
	}

	// The preview before clean-up: up to the last whole word, or the first
	// maxLength characters when no whole word fits.
	const wordPreview = trimmedText.slice(0, previewEnd).trimEnd();
	// Whether the preview ends in a dash, opening bracket or opening quote.
	// Checking this first keeps the slower full pattern off long previews.
	const canHaveUnfinishedEnding = /[\p{Pd}\p{Ps}\p{Pi}]$/u.test(wordPreview);

	// The same preview without an unfinished ending, which reads like a
	// mistake.
	const cleanPreview = canHaveUnfinishedEnding
		? wordPreview.replace(unfinishedEnding, "").trimEnd()
		: wordPreview;

	// Keep the unfinished ending when removing it would leave nothing to show.
	return cleanPreview || wordPreview;
});

// Whether the collapsed preview is shorter than the original text.
const isTruncated = computed(() => preview.value !== props.text);

// The text on screen: the preview while collapsed, otherwise the exact
// original text.
const visibleText = computed(() => {
	return isExpanded.value ? props.text : preview.value;
});

// Collapse whenever the text changes.
watch(
	() => props.text,
	() => {
		isExpanded.value = false;
	},
);
</script>
