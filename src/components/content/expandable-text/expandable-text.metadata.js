// Metadata for docs and CLI consumers that need to describe or generate
// expandable-text usage.
export const expandableTextMetadata = {
	name: "expandable-text",
	category: "content",
	summary: "A plain-text preview that expands to reveal the full text.",
	props: [
		{ name: "text", type: "string", default: "", summary: "The plain text to display." },
		{
			name: "maxLength",
			type: "number",
			default: 160,
			summary: "Target number of visible characters in the collapsed preview.",
		},
	],
	slots: [
		{ name: "show-more-label", summary: "Replace the Show more button label." },
		{ name: "show-less-label", summary: "Replace the Show less button label." },
	],
	parts: [
		{ name: "text", summary: "The currently visible text." },
		{ name: "toggle", summary: "The button that expands or collapses the text." },
	],
	examples: [],
};
