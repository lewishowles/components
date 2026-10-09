<!-- This fixture supplies local summaries for review browser tests. -->
<template>
	<form-flow-review v-bind="{ summaries }" />
</template>

<script setup>
/**
 * Provides browser-local answer summaries for the form-flow review tests.
 */
import { h } from "vue";

import FormFlowReview from "./form-flow-review.vue";

/**
 * Renders the custom account plan answer in the review fixture.
 *
 * @param  {object}  options
 *     The answer summary props.
 * @param  {string}  options.answer
 *     The account plan answer.
 *
 * @returns  {VNode}
 *     The custom answer summary.
 */
const customAnswerSummary = ({ answer }) => h("strong", { "data-test": "custom-answer" }, answer);

// Review data with a default answer and a custom answer renderer.
const summaries = [
	{
		id: "account",
		title: "Account details",
		fields: [
			{ fieldName: "email", label: "Email address", answer: "person@example.com" },
			{
				answer: "Professional",
				answerSummary: customAnswerSummary,
				fieldName: "plan",
				label: "Plan",
			},
		],
	},
];
</script>
