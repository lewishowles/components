// Describes donut-chart usage for documentation and CLI generation.
export const donutChartMetadata = {
	name: "donut-chart",
	category: "chart",
	summary: "An accessible SVG doughnut chart backed by labelled segment data.",
	props: [
		{
			name: "segments",
			type: "array",
			default: [],
			summary: "Chart segments, each with label and value data.",
		},
	],
	slots: [
		{
			name: "label",
			required: true,
			summary: "Accessible chart label.",
		},
		{
			name: "description",
			summary: "Accessible chart description.",
		},
	],
	parts: [{ name: "segment", summary: "Individual chart segment path." }],
	examples: [],
};
