<template>
	<component-playground
		v-bind="{ copy: template, componentModel }"
		id="playground-user-avatars"
		v-model="textSlots"
	>
		<template #title>Avatar limit</template>

		<template #introduction>
			<p>A limited list of avatars.</p>
		</template>

		<user-avatars v-bind="componentProps" v-model="componentModel" />

		<template #additional-code>
			<code-block :code="`const users = ${JSON.stringify(users, null, '\t')};`" />
		</template>
	</component-playground>
</template>

<script setup>
/**
 * Shows a capped group of user avatars.
 */
import { computed, ref } from "vue";
import useTemplateGenerator from "@/docs/views/components/composables/use-template-generator/use-template-generator";

// The current model value.
const componentModel = ref(null);

// Provide sample people for the avatar example.
const users = [
	{ name: "Woody", initials: "W", avatar: "https://picsum.photos/100/100.webp?random=1" },
	{ name: "Lotso", initials: "L", avatar: "https://picsum.photos/100/100.webp?random=2" },
	{ name: "Sulley", initials: "S", avatar: "https://picsum.photos/100/100.webp?random=3" },
	{ name: "Mike Wazowski", initials: "MW", avatar: "https://picsum.photos/100/100.webp?random=4" },
	{ name: "Remy", initials: "R", avatar: "https://picsum.photos/100/100.webp?random=5" },
	{ name: "Wall-E", initials: "WE", avatar: "https://picsum.photos/100/100.webp?random=6" },
	{ name: "Moana", initials: "M", avatar: "https://picsum.photos/100/100.webp?random=7" },
	{ name: "Merida", initials: "M", avatar: "https://picsum.photos/100/100.webp?random=8" },
];

// Props both for the template and for the component example itself.
const props = ref({
	users: {
		label: "Users",
		value: users,
		type: "array",
	},
	limit: {
		label: "Limit",
		value: 4,
		type: "number",
	},
});

// Convert our props into a format that can be passed directly to our component.
const componentProps = computed(() => {
	return Object.fromEntries(Object.entries(props.value).map(([key, prop]) => [key, prop.value]));
});

// Generate the example code shown beside this playground.
const template = useTemplateGenerator("user-avatars", { props });
</script>
