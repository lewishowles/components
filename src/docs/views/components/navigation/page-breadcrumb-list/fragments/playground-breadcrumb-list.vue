<template>
	<component-playground
		v-bind="{ copy: template, componentModel }"
		id="playground-breadcrumb-list"
		v-model="textSlots"
	>
		<template #title>Breadcrumb list</template>

		<breadcrumb-list v-bind="componentProps" v-model="componentModel">
			<breadcrumb-item href="/">Admin</breadcrumb-item>
			<breadcrumb-item href="/users">Users</breadcrumb-item>
			<breadcrumb-item current>Sophie Wardhaugh</breadcrumb-item>
		</breadcrumb-list>
	</component-playground>
</template>

<script setup>
/**
 * Shows linked ancestors and the current page in a trail.
 */
import { computed, ref } from "vue";
import useTemplateGenerator from "@/docs/views/components/composables/use-template-generator/use-template-generator";

// The current model value.
const componentModel = ref(null);
// Props both for the template and for the component example itself.
const props = ref({});

// Provide the slot content shown in the example.
const slots = computed(() => ({
	default: {
		value: [
			createLinkItem("Admin", "/"),
			createLinkItem("Users", "/users"),
			createCurrentItem("Sophie Wardhaugh"),
		],
	},
}));

/**
 * Generate a linked breadcrumb item for the example.
 *
 * @param  {string}  label
 *     The text shown for the link.
 * @param  {string}  href
 *     The link destination.
 *
 * @returns  {ComputedRef}
 *     The generated breadcrumb markup.
 */
function createLinkItem(label, href) {
	return useTemplateGenerator("breadcrumb-item", {
		props: {
			href: {
				value: href,
				isInline: true,
			},
		},
		slots: {
			default: {
				value: label,
			},
		},
	});
}

/**
 * Generate the breadcrumb item for the current page.
 *
 * @param  {string}  label
 *     The text shown for the current page.
 *
 * @returns  {ComputedRef}
 *     The generated breadcrumb markup.
 */
function createCurrentItem(label) {
	return useTemplateGenerator("breadcrumb-item", {
		props: {
			current: {
				value: true,
				isInline: true,
			},
		},
		slots: {
			default: {
				value: label,
			},
		},
	});
}

// Convert our props into a format that can be passed directly to our component.
const componentProps = computed(() => {
	return Object.fromEntries(Object.entries(props.value).map(([key, prop]) => [key, prop.value]));
});

// Generate the example code shown beside this playground.
const template = useTemplateGenerator("breadcrumb-list", { props, slots: slots.value });
</script>
