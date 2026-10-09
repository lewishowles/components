<template>
	<form-radio-group
		ref="radio-group"
		v-model="model"
		v-bind="{ inline: true, required, componentName: 'form-button-group' }"
	>
		<slot />

		<template #optional-indicator>
			<slot name="optional-indicator" />
		</template>

		<template #option="{ option, selected, id, name }">
			<slot name="option" v-bind="{ option, selected, id, name }">
				<component :is="resolveIconComponent(option.icon)" v-if="option.icon" />

				{{ option.label }}
			</slot>
		</template>

		<template #introduction>
			<slot name="introduction" />
		</template>
		<template #error>
			<slot name="error" />
		</template>
		<template #help>
			<slot name="help" />
		</template>
	</form-radio-group>
</template>

<script setup>
/**
 * Present radio choices as joined buttons.
 *
 * Options may use any format supported by `form-radio-group`.
 */
import { useTemplateRef } from "vue";
import { callComponentMethod } from "@lewishowles/helpers/vue";

import { resolveIconComponent } from "@/utilities/resolve-icon-component/resolve-icon-component.js";

defineProps({
	// Other props pass through to `form-radio-group`.

	/**
	 * Whether this field is required.
	 */
	required: {
		type: Boolean,
		default: false,
	},
});

// The value bound with `v-model`.
const model = defineModel({
	type: [String, Number],
});

// The underlying radio group, which owns the input focus behaviour.
const radioGroupRef = useTemplateRef("radio-group");

/**
 * Trigger focus on the selected radio button, or the first if no selection has
 * been made.
 */
function triggerFocus() {
	callComponentMethod(radioGroupRef.value, "triggerFocus");
}

defineExpose({
	triggerFocus,
});
</script>
