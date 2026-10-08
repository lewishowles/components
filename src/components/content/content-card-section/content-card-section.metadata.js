// Describes content card section usage for docs and CLI generation.
export const contentCardSectionMetadata = {
	name: "content-card-section",
	category: "content",
	summary:
		"A companion body section for content-card. Multiple sections stack with shared borders.",
	props: [],
	slots: [{ name: "default", summary: "Section content." }],
	parts: [{ name: "section", summary: "The section region." }],
	examples: [],
};
