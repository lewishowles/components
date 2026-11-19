<template>
	<div class="prose *:animate-fade-in *:stagger">
		<h1>@lewishowles/components</h1>

		<p>
			Beautiful, accessible components that are easy for you to use and easy for people to use in
			your app.
		</p>

		<p>
			Most components were created as they were needed. They save you from repeating the same work
			across interfaces, so you can focus on the experience you're building.
		</p>

		<h2>Accessibility first</h2>

		<p>
			The web is for everyone. Making your interfaces accessible helps everyone, including people
			who rely on it most.
		</p>

		<p>
			The components have accessibility built in, and the docs explain how to use them with
			accessibility in mind. Some components also show a visible error when an accessibility
			standard isn't met, such as when a form field has no label.
		</p>

		<p>
			<router-link v-bind="{ to: { name: 'getting-started' } }">Get started &rarr;</router-link>
		</p>
	</div>

	<div class="mt-12 grid gap-8 lg:grid-cols-4">
		<div
			v-for="(section, index) in internalSections"
			:key="section.label"
			class="animate-fade-in stagger rounded-md px-6 py-5 dark:ring-0"
			:class="section.colours"
			:style="{ '--stagger-index': index + 1 }"
		>
			<component :is="section.icon" class="mb-6 block size-12" />

			<h3 class="font-semibold">
				{{ section.label }}
			</h3>

			<ol class="font-mono">
				<li v-for="item in section.items" :key="item.label">
					<router-link
						v-bind="{ to: item.to }"
						class="group hocus:underline flex items-center justify-between py-1 font-mono text-current no-underline"
					>
						{{ item.label }}

						<icon-arrow-right
							class="group-hocus:opacity-100 group-hocus:translate-x-0 size-3 -translate-x-1 opacity-0 transition"
						/>
					</router-link>
				</li>
			</ol>
		</div>
	</div>
</template>

<script setup>
/**
 * Introduces the library and organises its documentation sections.
 */
import { computed } from "vue";
import { isNonEmptyArray } from "@lewishowles/helpers/array";
import useMenu from "@/docs/composables/use-menu/use-menu";
import useTitle from "@/docs/composables/use-title/use-title";

import IconChart from "./fragments/icon/icon-chart.vue";
import IconComposables from "./fragments/icon/icon-composables.vue";
import IconContent from "./fragments/icon/icon-content.vue";
import IconDisplay from "./fragments/icon/icon-display.vue";
import IconForm from "./fragments/icon/icon-form.vue";
import IconGeneral from "./fragments/icon/icon-general.vue";
import IconIcons from "./fragments/icon/icon-icons.vue";
import IconInteraction from "./fragments/icon/icon-interaction.vue";
import IconMessaging from "./fragments/icon/icon-messaging.vue";
import IconNavigation from "./fragments/icon/icon-navigation.vue";

// The page title setter shared by the docs app.
const { setTitle } = useTitle();

setTitle("");

// The menu entries used to build the home page sections.
const { menuItems } = useMenu();

// Our section configuration allows the menu to be built dynamically in the
// template, but still have unique features for each section.
const sectionConfiguration = {
	Chart: {
		icon: IconChart,
		colours:
			"bg-orange-50 ring-orange-200 text-orange-800 dark:bg-orange-500/20 dark:text-orange-200",
	},
	Composables: {
		icon: IconComposables,
		colours: "bg-cyan-50 ring-cyan-200 text-cyan-800 dark:bg-cyan-500/20 dark:text-cyan-200",
	},
	Content: {
		icon: IconContent,
		colours:
			"bg-purple-50 ring-purple-200 text-purple-800 dark:bg-purple-500/20 dark:text-purple-200",
	},
	Display: {
		icon: IconDisplay,
		colours: "bg-pink-50 ring-pink-200 text-pink-800 dark:bg-pink-500/20 dark:text-pink-200",
	},
	Form: {
		icon: IconForm,
		colours: "bg-blue-50 ring-blue-200 text-blue-800 dark:bg-blue-500/20 dark:text-blue-200",
	},
	"Form fields": {
		icon: IconForm,
		colours:
			"bg-orange-50 ring-orange-200 text-orange-800 dark:bg-orange-500/20 dark:text-orange-200",
	},
	General: {
		icon: IconGeneral,
		colours: "bg-grey-50 ring-grey-200 text-grey-800 dark:bg-grey-500/20 dark:text-grey-200",
	},
	Icons: {
		icon: IconIcons,
		colours:
			"bg-indigo-50 ring-indigo-200 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-200",
	},
	Interaction: {
		icon: IconInteraction,
		colours: "bg-green-50 ring-green-200 text-green-800 dark:bg-green-500/20 dark:text-green-200",
	},
	Messaging: {
		icon: IconMessaging,
		colours: "bg-teal-50 ring-teal-200 text-teal-800 dark:bg-teal-500/20 dark:text-teal-200",
	},
	Navigation: {
		icon: IconNavigation,
		colours: "bg-red-50 ring-red-200 text-red-800 dark:bg-red-500/20 dark:text-red-200",
	},
	Utilities: {
		icon: IconGeneral,
		colours:
			"bg-yellow-50 ring-yellow-200 text-yellow-800 dark:bg-yellow-500/20 dark:text-yellow-200",
	},
};

// Our internal copy of the menu, grouped by category, with the required
// additional config, ready for use in our template.
const internalSections = computed(() => {
	if (!isNonEmptyArray(menuItems.value)) {
		return [];
	}

	// The home page sections grouped by menu category.
	const sections = {};

	menuItems.value.forEach((item) => {
		if (item.section === "Introduction") {
			return;
		}

		if (!Object.hasOwn(sections, item.section)) {
			sections[item.section] = {
				label: item.section,
				items: [],
				...sectionConfiguration[item.section],
			};
		}

		sections[item.section].items.push(item);
	});

	Object.values(sections).forEach((section) => {
		section.items.sort((firstItem, secondItem) => firstItem.label.localeCompare(secondItem.label));
	});

	return sections;
});
</script>
