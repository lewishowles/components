// Describes breadcrumb-list usage for documentation and CLI generation.
export const breadcrumbListMetadata = {
	name: "breadcrumb-list",
	category: "navigation",
	summary: "A labelled breadcrumb navigation list.",
	props: [
		{
			name: "label",
			type: "string",
			default: "Breadcrumb",
			summary: "Accessible label for the breadcrumb navigation.",
		},
	],
	slots: [
		{
			name: "default",
			summary: "Breadcrumb items.",
		},
	],
	parts: [
		{ name: "nav", summary: "Navigation wrapper hosting the scroll indicators." },
		{ name: "list", summary: "Ordered list containing all breadcrumb items." },
	],
	examples: [],
};
