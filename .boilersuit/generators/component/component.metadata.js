// Metadata for docs and CLI consumers that need to describe or generate
// {{ NAME | kebab }} usage.
export const {{ NAME | camel }}Metadata = {
	name: "{{ NAME | kebab }}",
	category: "{{ CATEGORY }}",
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
