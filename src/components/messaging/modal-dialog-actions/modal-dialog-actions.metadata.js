// Metadata for docs and CLI consumers that need to describe or generate
// modal-dialog-actions usage.
export const modalDialogActionsMetadata = {
	name: "modal-dialog-actions",
	category: "messaging",
	summary: "A layout wrapper for dialog action buttons.",
	slots: [
		{
			name: "default",
			summary: "Dialog action controls.",
		},
	],
	parts: [{ name: "actions", summary: "Container for dialog action controls." }],
	examples: [],
};
