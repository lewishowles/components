// Metadata for docs and CLI consumers that need to describe or generate
// tab-group usage.
export const tabGroupMetadata = {
	name: "tab-group",
	category: "content",
	summary: "A grouped tab interface for switching between tab-item panels.",
	props: [
		{
			name: "activation",
			type: "string",
			default: "auto",
			values: ["auto", "manual"],
			summary: "Whether tabs activate on focus or explicit selection.",
		},
		{
			name: "rememberSelection",
			type: "boolean",
			default: false,
			summary: "Remember the selected tab across renders.",
		},
		{
			name: "wrap",
			type: "boolean",
			default: false,
			summary: "Wrap keyboard navigation from last tab to first.",
		},
	],
	slots: [
		{ name: "default", summary: "Tab item panels." },
		{ name: "label", summary: "Required. Visually hidden label that names the tab list." },
	],
	parts: [
		{ name: "nav", summary: "Navigation wrapper containing the tab list." },
		{ name: "tab-list", summary: "Container for tab buttons." },
		{ name: "tab", summary: "Individual tab button." },
	],
	examples: [],
};
