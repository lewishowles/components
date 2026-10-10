// Describes dropdown-menu-link usage for documentation and CLI generation.
export const dropdownMenuLinkMetadata = {
	name: "dropdown-menu-link",
	category: "interaction",
	summary: "A styled link item for dropdown-menu.",
	props: [
		{
			name: "selected",
			type: "boolean",
			default: false,
			summary: "Show the selected state.",
		},
	],
	slots: [
		{
			name: "default",
			summary: "Menu item label.",
		},
	],
	examples: [],
};
