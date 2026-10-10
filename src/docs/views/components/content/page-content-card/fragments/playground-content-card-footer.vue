<template>
	<component-playground
		v-bind="{ copy: template }"
		id="playground-content-card-footer"
		v-model="textSlots"
	>
		<template #title>Card with footer</template>

		<template #introduction>
			Pass
			<code>class</code>
			directly to
			<code>content-card-footer</code>
			to extend its styles. The base structural styles (border, rounding, flex, padding) are always
			applied.
		</template>

		<content-card>
			<content-card-header v-bind="{ iconClasses: 'text-success' }">
				<template #icon>
					<icon-check-circled />
				</template>

				{{ textSlots.title.value }}
			</content-card-header>

			<content-card-section>
				{{ textSlots.default.value }}
			</content-card-section>

			<content-card-footer class="bg-surface-subtle">
				{{ textSlots.footer.value }}
			</content-card-footer>
		</content-card>
	</component-playground>
</template>

<script setup>
/**
 * Shows how a card footer accepts additional styling.
 */
import { computed, ref } from "vue";
import useTemplateGenerator from "@/docs/views/components/composables/use-template-generator/use-template-generator";

// Keep the playground text editable for the example.
const textSlots = ref({
	title: {
		label: "Title",
		value: "Connection health",
	},
	default: {
		label: "Content",
		value: "All sensors reported recently.",
		type: "textarea",
	},
	footer: {
		label: "Footer",
		value: "Last checked just now",
	},
});

// Generate the header markup used in the example.
const headerTemplate = useTemplateGenerator("content-card-header", {
	props: { iconClasses: { value: "text-success" } },
	slots: computed(() => ({
		icon: { value: "<icon-check-circled />" },
		default: textSlots.value.title,
	})),
	indent: 1,
});

// Generate the section markup used in the example.
const sectionTemplate = useTemplateGenerator("content-card-section", {
	slots: computed(() => ({ default: textSlots.value.default })),
	indent: 1,
});

// Generate the footer markup used in the example.
const footerTemplate = useTemplateGenerator("content-card-footer", {
	props: { class: { value: "bg-grey-50", isInline: true } },
	slots: computed(() => ({ default: textSlots.value.footer })),
	indent: 1,
});

// Generate the example code shown beside this playground.
const template = useTemplateGenerator("content-card", {
	additionalContent: [headerTemplate, sectionTemplate, footerTemplate],
});
</script>
