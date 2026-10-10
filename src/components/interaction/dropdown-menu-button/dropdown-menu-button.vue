<template>
	<ui-button
		class="hocus:border-current hocus:bg-surface-subtle hocus:text-primary w-full justify-start border-s-2 px-4 py-2"
		:class="{
			'bg-surface-subtle text-primary border-current': selected,
			'border-transparent': !selected,
		}"
		v-bind="{ iconStart: icon }"
		:role="isNarrow ? undefined : 'menuitem'"
		data-test="dropdown-menu-button"
		@click="handleSelect"
	>
		<slot />
	</ui-button>
</template>

<script setup>
/**
 * Render a menu action that closes its parent after selection.
 */
import { inject } from "vue";

defineProps({
	/**
	 * An icon to show with this button, which will appear at its start.
	 */
	icon: {
		type: String,
		default: null,
	},

	/**
	 * Whether this menu button should show a selected state.
	 */
	selected: {
		type: Boolean,
		default: false,
	},
});

// Functions provided by the parent dropdown-menu, keyed by component name.
const { isNarrow = false, selectMenuItem } = inject("dropdown-menu", {});

/**
 * Tell the parent to close the menu and restore trigger focus after selection.
 */
function handleSelect() {
	selectMenuItem?.();
}
</script>
