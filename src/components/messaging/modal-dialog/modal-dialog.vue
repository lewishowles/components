<template>
	<base-modal
		ref="dialog"
		v-bind="baseModalProps"
		data-component="modal-dialog"
		:data-state="props.variant"
		@dialog:close="emit('dialog:close')"
	>
		<template #close-dialog-label>
			<slot name="close-dialog-label" />
		</template>

		<modal-dialog-title v-if="haveTitle" data-part="title">
			<slot name="title" />

			<template #subtitle>
				<slot name="subtitle" />
			</template>
		</modal-dialog-title>

		<conditional-wrapper :id="descriptionId" :wrap="props.variant === 'alert'">
			<slot v-bind="{ titleId, descriptionId }" />
		</conditional-wrapper>

		<template #actions>
			<modal-dialog-actions v-if="haveActions" data-part="actions">
				<slot name="actions" />
			</modal-dialog-actions>
		</template>
	</base-modal>
</template>

<script setup>
/**
 * Displays a modal dialog with accessible title and close behaviour.
 */
import { computed, onMounted, provide, useAttrs, useId, useSlots, useTemplateRef } from "vue";
import { callComponentMethod, isNonEmptySlot } from "@lewishowles/helpers/vue";
import { isNonEmptyString } from "@lewishowles/helpers/string";

import ConditionalWrapper from "@/components/general/conditional-wrapper/conditional-wrapper.vue";

// The dialog's opening, focus, variant, and inert options.
const props = defineProps({
	/**
	 * Whether the dialog should open itself immediately. Defaults to true,
	 * matching base-modal, since a dialog rendered without this would mount
	 * hidden and require the consumer to open it manually.
	 */
	initiallyOpen: {
		type: Boolean,
		default: true,
	},

	/**
	 * Whether to always focus the dialog itself on open. Defaults to false so
	 * the autofocus title receives focus first, announcing the dialog purpose
	 * before the close button. A dialog with no title is focused itself.
	 */
	focusDialogOnOpen: {
		type: Boolean,
		default: false,
	},

	/**
	 * The variant of this dialog. "alert" renders role="alertdialog" and is
	 * intended for dialogs that interrupt the user and require a response.
	 */
	variant: {
		type: String,
		default: "dialog",
		validator: (value) => ["dialog", "alert"].includes(value),
	},

	/**
	 * Whether this dialog is inert (disabled and not interactive). Forwarded to
	 * base-modal when stacking modals via modal-controller.
	 */
	inert: {
		type: Boolean,
		default: false,
	},
});

// The close event forwarded from the base modal.
const emit = defineEmits(["dialog:close"]);
// The attributes forwarded to the base modal.
const attrs = useAttrs();
// A reference to the base-modal component.
const dialog = useTemplateRef("dialog");
// The slots that provide the dialog's title and actions.
const slots = useSlots();
// A stable id for the title element, provided to modal-dialog-title via
// injection so it can apply it as its own id.
const titleId = useId();
// A stable id consumers can apply to a description element, then read back
// via the descriptionId slot prop for aria-describedby wiring.
const descriptionId = useId();
// Whether we have content for the title slot.
const haveTitle = computed(() => isNonEmptySlot(slots.title));
// Whether we have content for the actions slot.
const haveActions = computed(() => isNonEmptySlot(slots.actions));

// Whether the dialog has an accessible name from a title or ARIA attribute.
const haveAccessibleName = computed(
	() =>
		haveTitle.value ||
		isNonEmptyString(attrs["aria-labelledby"]) ||
		isNonEmptyString(attrs["aria-label"]),
);

// The ARIA role override: "alertdialog" for alert variants, null otherwise
// (preserving the native implicit "dialog" role).
const dialogRole = computed(() => (props.variant === "alert" ? "alertdialog" : null));
// The title ID for aria-labelledby when a title slot is populated, otherwise
// null.
const ariaLabelledby = computed(() => (haveTitle.value ? titleId : null));
// The description ID for aria-describedby on alert dialogs, otherwise null.
const ariaDescribedby = computed(() => (props.variant === "alert" ? descriptionId : null));

// Props forwarded to base-modal, keeping variant out of the spread so it
// does not reach the underlying <dialog> element as an unknown attribute.
const baseModalProps = computed(() => ({
	initiallyOpen: props.initiallyOpen,
	focusDialogOnOpen: props.focusDialogOnOpen,
	dialogRole: dialogRole.value,
	ariaLabelledby: ariaLabelledby.value,
	ariaDescribedby: ariaDescribedby.value,
	inert: props.inert,
}));

// Provide the titleId so modal-dialog-title can inject it and apply it as
// its own id, completing the aria-labelledby link.
provide("modal-dialog-title-id", titleId);

// Validate that the dialog has an accessible label.
onMounted(() => {
	if (import.meta.env.DEV && !haveAccessibleName.value) {
		console.warn(
			"[modal-dialog] No accessible label found. Provide a `title` slot, `aria-label`, or `aria-labelledby`.",
		);
	}
});

/**
 * Open the dialog.
 */
function openDialog() {
	callComponentMethod(dialog.value, "open");
}

/**
 * Close the dialog.
 */
function closeDialog() {
	callComponentMethod(dialog.value, "close");
}

defineExpose({
	open: openDialog,
	close: closeDialog,
});
</script>
