<template>
	<define-template>
		<nav>
			<ol class="flex flex-col gap-6">
				<app-menu-section>
					<template #title>Introduction</template>

					<app-menu-link to="/getting-started">Getting started</app-menu-link>
					<app-menu-link to="/styling-hooks">Styling hooks</app-menu-link>
					<app-menu-link to="/theming">Theming</app-menu-link>
					<app-menu-link to="/stylesheet-utilities">Stylesheet utilities</app-menu-link>
				</app-menu-section>

				<app-menu-section>
					<template #title>Form</template>

					<app-menu-link to="/form/form-wrapper">form-wrapper</app-menu-link>
					<app-menu-link to="/form/form-flow">form-flow</app-menu-link>
					<app-menu-link to="/form/form-field">form-field</app-menu-link>
					<app-menu-link to="/form/form-screen">form-screen</app-menu-link>
				</app-menu-section>

				<app-menu-section>
					<template #title>Form fields</template>

					<app-menu-link to="/form/form-actions">form-actions</app-menu-link>
					<app-menu-link to="/form/form-button-group">form-button-group</app-menu-link>
					<app-menu-link to="/form/form-checkbox">form-checkbox</app-menu-link>
					<app-menu-link to="/form/form-checkbox-group">form-checkbox-group</app-menu-link>
					<app-menu-link to="/form/form-combo-box">form-combo-box</app-menu-link>
					<app-menu-link to="/form/form-date">form-date</app-menu-link>
					<app-menu-link to="/form/form-fieldset">form-fieldset</app-menu-link>
					<app-menu-link to="/form/form-file">form-file</app-menu-link>
					<app-menu-link to="/form/form-input">form-input</app-menu-link>
					<app-menu-link to="/form/form-layout">form-layout</app-menu-link>
					<app-menu-link to="/form/form-radio-group">form-radio-group</app-menu-link>
					<app-menu-link to="/form/form-select">form-select</app-menu-link>
					<app-menu-link to="/form/form-textarea">form-textarea</app-menu-link>
				</app-menu-section>

				<app-menu-section>
					<template #title>Interaction</template>

					<app-menu-link to="/interaction/copy-content">copy-content</app-menu-link>
					<app-menu-link to="/interaction/dropdown-menu">dropdown-menu</app-menu-link>
					<app-menu-link to="/interaction/link-tag">link-tag</app-menu-link>
					<app-menu-link to="/interaction/star-rating">star-rating</app-menu-link>
					<app-menu-link to="/interaction/ui-button">ui-button</app-menu-link>
				</app-menu-section>

				<app-menu-section>
					<template #title>Content</template>

					<app-menu-link to="/content/accordion-group">accordion-group</app-menu-link>
					<app-menu-link to="/content/combo-box">combo-box</app-menu-link>
					<app-menu-link to="/content/content-card">content-card</app-menu-link>
					<app-menu-link to="/content/content-separator">content-separator</app-menu-link>
					<app-menu-link to="/content/data-table">data-table</app-menu-link>
					<app-menu-link to="/content/display-date">display-date</app-menu-link>
					<app-menu-link to="/content/expandable-text">expandable-text</app-menu-link>
					<app-menu-link to="/content/flash-messages">flash-messages</app-menu-link>
					<app-menu-link to="/content/floating-details">floating-details</app-menu-link>
					<app-menu-link to="/content/loading-indicator">loading-indicator</app-menu-link>
					<app-menu-link to="/content/loading-skeleton">loading-skeleton</app-menu-link>
					<app-menu-link to="/content/loading-spinner">loading-spinner</app-menu-link>
					<app-menu-link to="/content/none-found">none-found</app-menu-link>
					<app-menu-link to="/content/relative-date">relative-date</app-menu-link>
					<app-menu-link to="/content/searchable-list">searchable-list</app-menu-link>
					<app-menu-link to="/content/summary-details">summary-details</app-menu-link>
					<app-menu-link to="/content/tab-group">tab-group</app-menu-link>
				</app-menu-section>

				<app-menu-section>
					<template #title>Icons</template>

					<app-menu-link to="/icon/icons">icons</app-menu-link>
				</app-menu-section>

				<app-menu-section>
					<template #title>Navigation</template>

					<app-menu-link to="/navigation/app-pagination">app-pagination</app-menu-link>
					<app-menu-link to="/navigation/breadcrumb-list">breadcrumb-list</app-menu-link>
				</app-menu-section>

				<app-menu-section>
					<template #title>Display</template>

					<app-menu-link to="/display/image-tag">image-tag</app-menu-link>
					<app-menu-link to="/display/user-avatars">user-avatars</app-menu-link>
				</app-menu-section>

				<app-menu-section>
					<template #title>Messaging</template>

					<app-menu-link to="/messaging/alert-message">alert-message</app-menu-link>
					<app-menu-link to="/messaging/confirm-dialog">confirm-dialog</app-menu-link>
					<app-menu-link to="/messaging/modal-controller">modal-controller</app-menu-link>
					<app-menu-link to="/messaging/modal-dialog">modal-dialog</app-menu-link>
					<app-menu-link to="/messaging/notification-handler">notification-handler</app-menu-link>
					<app-menu-link to="/messaging/pill-badge">pill-badge</app-menu-link>
					<app-menu-link to="/messaging/step-indicator">step-indicator</app-menu-link>
				</app-menu-section>

				<app-menu-section>
					<template #title>Chart</template>

					<app-menu-link to="/chart/chart-legend">chart-legend</app-menu-link>
					<app-menu-link to="/chart/donut-chart">donut-chart</app-menu-link>
					<app-menu-link to="/chart/progress-bar">progress-bar</app-menu-link>
					<app-menu-link to="/chart/spark-bar">spark-bar</app-menu-link>
				</app-menu-section>

				<app-menu-section>
					<template #title>General</template>

					<app-menu-link to="/general/conditional-wrapper">conditional-wrapper</app-menu-link>
				</app-menu-section>

				<app-menu-section>
					<template #title>Composables</template>

					<app-menu-link to="/composables/use-chart-config">useChartConfig</app-menu-link>
					<app-menu-link to="/composables/use-combobox">useCombobox</app-menu-link>
					<app-menu-link to="/composables/use-filtered-items">useFilteredItems</app-menu-link>
					<app-menu-link to="/composables/use-flash-messages">useFlashMessages</app-menu-link>
					<app-menu-link to="/composables/use-floating-position">useFloatingPosition</app-menu-link>
					<app-menu-link to="/composables/use-form">useForm</app-menu-link>
					<app-menu-link to="/composables/use-form-data">useFormData</app-menu-link>
					<app-menu-link to="/composables/use-modal-dialog">useModalDialog</app-menu-link>
					<app-menu-link to="/composables/use-notifications">useNotifications</app-menu-link>
				</app-menu-section>

				<app-menu-section>
					<template #title>Helpers</template>

					<app-menu-link to="/helpers/configure-date-helpers">configureDateHelpers</app-menu-link>
				</app-menu-section>

				<app-menu-section>
					<template #title>Utilities</template>

					<app-menu-link to="/utilities/extend-component">extendComponent</app-menu-link>
				</app-menu-section>
			</ol>
		</nav>
	</define-template>

	<floating-details
		v-if="!showFullMenu"
		ref="menu-floating-details"
		class="lg:hidden"
		summary-classes="button -me-[1em] dark:text-white"
		details-additional-classes="-me-6"
		v-bind="{ iconOnly: true, iconClosed: 'icon-hamburger', iconOpen: 'icon-cross', align: 'end' }"
	>
		<template #summary>Menu</template>

		<reuse-template />
	</floating-details>

	<reuse-template v-if="showFullMenu" class="hidden lg:block" />
</template>

<script setup>
/**
 * While `app-menu` could be auto-generated in some way, based on importing the
 * components from the components folder, what we're actually displaying is a
 * component showcase page, not the component itself, and by manually creating
 * our navigation menu we can more cleanly order the components based on their
 * importance, or exclude supplementary components, for example.
 */
import { breakpointsTailwind, createReusableTemplate, useBreakpoints } from "@vueuse/core";
import { useRoute } from "vue-router";
import { useTemplateRef, watch } from "vue";
import { callComponentMethod } from "@lewishowles/helpers/vue";

import AppMenuLink from "./fragments/app-menu-link/app-menu-link.vue";
import AppMenuSection from "./fragments/app-menu-section/app-menu-section.vue";

// Share the same menu content between the full and floating layouts.
const [DefineTemplate, ReuseTemplate] = createReusableTemplate();
// Access the route information.
const route = useRoute();
// Our floating details element, so we can close it as required.
const floatingDetailsComponent = useTemplateRef("menu-floating-details");
// Set up our breakpoints to use Tailwind media queries.
const breakpoints = useBreakpoints(breakpointsTailwind);
// Whether to show the full menu, which is shown when reaching the "lg"
// breakpoint.
const showFullMenu = breakpoints.greaterOrEqual("lg");

// Close the floating menu when navigation changes the current route.
watch(
	() => route.fullPath,
	() => {
		callComponentMethod(floatingDetailsComponent.value, "closeDetails");
	},
);
</script>
