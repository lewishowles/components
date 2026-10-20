// Metadata for docs and CLI consumers that need to describe or generate
// expandable-text usage.
export const expandableTextMetadata = {
	name: "expandable-text",
	category: "content",
	summary: "[Describe what this component does.]",
	props: [
		{
			name: "example",
			type: "string",
			default: null,
			summary: "[Describe what this prop controls.]",
		},
	],
	slots: [
		{
			name: "default",
			summary: "[Describe the default content.]",
		},
	],
	examples: [],
};
