// Describes accordion group usage for docs and CLI generation.
export const accordionGroupMetadata = {
	name: "accordion-group",
	category: "content",
	summary: "A grouped accordion with optional show-all and hide-all controls.",
	props: [
		{
			name: "headingLevel",
			type: "String",
			default: "h2",
			summary: "Heading level used by child accordion panels.",
		},
	],
	slots: [
		{
			name: "default",
			summary: "One or more accordion-panel components.",
		},
		{
			name: "show-all-panels-label",
			summary: "Label for the show-all control.",
		},
		{
			name: "hide-all-panels-label",
			summary: "Label for the hide-all control.",
		},
	],
	parts: [{ name: "controls", summary: "Expand all and collapse all buttons." }],
	examples: [],
};
