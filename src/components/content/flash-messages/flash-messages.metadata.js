// Describes flash messages usage for docs and CLI generation.
export const flashMessagesMetadata = {
	name: "flash-messages",
	category: "content",
	summary: "A namespaced list of transient messages from useFlashMessages.",
	props: [
		{
			name: "namespace",
			type: "string",
			default: null,
			summary: "Flash-message namespace to display.",
		},
	],
	slots: [
		{
			name: "default",
			summary: "Custom message content.",
		},
		{
			name: "icon",
			summary: "Custom icon content.",
		},
	],
	examples: [],
};
