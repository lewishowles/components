<template>
	<link-tag
		class="hocus:border-current hocus:bg-surface-subtle w-full border-s-2 px-4 py-2"
		:class="{
			'bg-surface-subtle border-current': selected,
			'border-transparent': !selected,
		}"
		:role="isNarrow ? undefined : 'menuitem'"
		data-test="dropdown-menu-link"
		@click="handleSelect"
	>
		<slot />
	</link-tag>
</template>

<script setup>
/**
 * Render a menu link that closes its parent after selection.
 */
import { inject } from "vue";

defineProps({
	/**
	 * Whether this menu link should show a selected state.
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
