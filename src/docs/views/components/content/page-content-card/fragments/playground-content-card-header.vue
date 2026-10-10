<template>
	<component-playground
		v-bind="{ copy: template }"
		id="playground-content-card-header"
		v-model="slots"
	>
		<template #title>Header content</template>

		<template #introduction>A card with an icon and additional header content.</template>

		<content-card>
			<content-card-header>
				<template #icon>
					<icon-users />
				</template>

				{{ slots.title.value }}

				<template #additional>
					<pill-badge>16 users</pill-badge>
				</template>
			</content-card-header>

			<content-card-section>
				{{ slots.default.value }}
			</content-card-section>
		</content-card>
	</component-playground>
</template>

<script setup>
/**
 * Shows an icon and extra content in a card header.
 */
import { computed, ref } from "vue";
import useTemplateGenerator from "@/docs/views/components/composables/use-template-generator/use-template-generator";

// Generate the badge shown in the card header.
const pillBadgeContent = useTemplateGenerator("pill-badge", {
	slots: {
		default: {
			value: "16 users",
		},
	},
	indent: 1,
});

// Provide the slot content shown in the example.
const slots = ref({
	icon: {
		label: "Icon",
		value: "<icon-users />",
	},
	title: {
		label: "Title",
		value: "Recent users",
	},
	additional: {
		label: "Header additional",
		value: pillBadgeContent.value,
	},
	default: {
		label: "Content",
		value: "Four cameras are online and recording.",
		type: "textarea",
	},
});

// Generate the header markup used in the example.
const headerTemplate = useTemplateGenerator("content-card-header", {
	slots: computed(() => ({
		icon: slots.value.icon,
		default: slots.value.title,
		additional: slots.value.additional,
	})),
	indent: 1,
});

// Generate the section markup used in the example.
const sectionTemplate = useTemplateGenerator("content-card-section", {
	slots: computed(() => ({ default: slots.value.default })),
	indent: 1,
});

// Generate the example code shown beside this playground.
const template = useTemplateGenerator("content-card", {
	additionalContent: [headerTemplate, sectionTemplate],
});
</script>
