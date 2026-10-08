// Describes loading indicator usage for docs and CLI generation.
export const loadingIndicatorMetadata = {
	name: "loading-indicator",
	category: "content",
	summary: "An inline loading state with spinner and accessible label text.",
	props: [
		{
			name: "large",
			type: "boolean",
			default: false,
			summary: "Use the large indicator size.",
		},
		{
			name: "spinnerClasses",
			type: "string | array | object",
			default: null,
			summary: "Classes applied to the spinner.",
		},
	],
	slots: [
		{
			name: "default",
			summary: "Loading label text.",
		},
	],
	examples: [],
};
