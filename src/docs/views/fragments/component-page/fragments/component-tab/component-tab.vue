<template>
	<tab-item>
		<template #label>
			<slot name="title" />
		</template>

		<div class="docs-component-tab *:animate-fade-in *:stagger mb-4 space-y-4">
			<h2 class="text-content-strong mt-8 mb-4 text-xl font-bold"><slot name="title" /></h2>

			<slot name="post-title" />

			<ol v-if="haveSections && sectionCount > 1" class="ms-6 flex list-decimal flex-col gap-2">
				<li v-for="section in sections" :key="section.id" class="ps-2">
					<a :href="`#${section.id}`" class="text-content-strong">{{ section.title }}</a>
				</li>
			</ol>

			<slot />
		</div>

		<slot name="post-content" />
	</tab-item>
</template>

<script setup>
/**
 * Arranges the sections shown in a component reference tab.
 */
import { arrayLength, isNonEmptyArray } from "@lewishowles/helpers/array";
import { computed, provide, ref } from "vue";
import { isNonEmptyString } from "@lewishowles/helpers/string";

// Any sections that are contained in this tab, which are used to populate the
// table of contents.
const sections = ref([]);
// Whether any sections are present.
const haveSections = computed(() => isNonEmptyArray(sections.value));
// Whether any sections are present.
const sectionCount = computed(() => arrayLength(sections.value));

provide("component-tab", {
	registerSection,
});

/**
 * Register a section, which can then be used in the table of contents.
 *
 * @param  {object}  options
 *     The section details to register.
 * @param  {string}  options.id
 *     The ID of the section.
 * @param  {string}  options.title
 *     The title of the section.
 */
function registerSection({ id, title }) {
	if (!isNonEmptyString(id) || !isNonEmptyString(title)) {
		return;
	}

	sections.value.push({ id, title });
}
</script>
