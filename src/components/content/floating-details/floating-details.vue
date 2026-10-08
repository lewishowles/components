<template>
	<summary-details
		ref="summary-details"
		data-component="floating-details"
		data-test="floating-details"
		v-bind="summaryDetailsProps"
		@open="handleOpen"
		@close="handleClose"
	>
		<template #summary="summarySlotProps">
			<slot name="summary" v-bind="summarySlotProps ?? {}" />
		</template>

		<template #default="contentSlotProps">
			<overlay-sheet
				:class="props.detailsClasses"
				v-bind="{
					isOpen,
					isSheet: isNarrow,
					label: sheetLabel,
					closeWithEscape: props.closeWithEscape,
				}"
				data-test="floating-details-sheet"
				@click="handleSheetClick"
				@dismiss="handleDismiss"
			>
				<template #close-dialog-label>
					<slot name="close-dialog-label">Close dialog</slot>
				</template>

				<slot v-bind="contentSlotProps" />
			</overlay-sheet>
		</template>
	</summary-details>
</template>

<script setup>
/**
 * Shows disclosure content in a floating panel or narrow sheet.
 */
import { callComponentMethod } from "@lewishowles/helpers/vue";
import { cn } from "@/utilities/cn.js";
import { computed, ref, toRef, useAttrs, useTemplateRef } from "vue";
import { onClickOutside } from "@vueuse/core";
import { useResponsiveFloatingPanel } from "@/composables/use-floating-position/use-responsive-floating-panel.js";

import OverlaySheet from "@/components/messaging/overlay-sheet/overlay-sheet.vue";

defineOptions({ inheritAttrs: false });

// The options supplied to this floating details component.
const props = defineProps({
	/**
	 * Whether to align the panel to the start or end of the summary. The panel
	 * flips to the opposite side if it would clip the viewport edge.
	 */
	align: {
		type: String,
		default: "start",
	},

	/**
	 * Whether to close the panel when Escape is pressed.
	 */
	closeWithEscape: {
		type: Boolean,
		default: true,
	},

	/**
	 * Whether to close the panel when clicking outside it.
	 */
	closeWithClickOutside: {
		type: Boolean,
		default: true,
	},

	/**
	 * Whether to open the panel above or below the trigger. The panel flips to
	 * the opposite side if it would clip the viewport edge.
	 */
	placement: {
		type: String,
		default: "below",
	},

	/**
	 * Any classes to add to the summary element, allowing styling to wrap both
	 * the summary and icons.
	 */
	summaryClasses: {
		type: [String, Array, Object],
		default: "button--muted",
	},

	/**
	 * Any additional classes to apply to the details panel, merged on top of
	 * the panel's base styles. Classes that conflict with the base styles
	 * override them as necessary.
	 */
	detailsClasses: {
		type: [String, Array, Object],
		default: null,
	},
});

// The attributes forwarded to the component root.
const attrs = useAttrs();
// The summary-details element used to read the trigger and content.
const summaryDetailsReference = useTemplateRef("summary-details");
// Whether details are currently open.
const isOpen = ref(false);
// The trigger element exposed by summary-details.
const summaryElementRef = computed(() => summaryDetailsReference.value?.summaryElement);
// The disclosure content element used for panel positioning.
const contentElementRef = computed(() => summaryDetailsReference.value?.contentElement);
// Derive a useful dialog label from the visible summary trigger.
const sheetLabel = computed(() => summaryElementRef.value?.textContent?.trim() || "Details");

// Positions the panel next to the summary on wide screens, and reports when
// the screen is narrow enough to show the overlay sheet instead.
const {
	computedPlacement,
	computedAlign,
	isNarrow,
	isPositioning,
	placementClasses,
	positioningTick,
	handleOpen: handleFloatingOpen,
} = useResponsiveFloatingPanel({
	isOpen,
	triggerElement: summaryElementRef,
	panelElement: contentElementRef,
	initialPlacement: toRef(props, "placement"),
	initialAlign: toRef(props, "align"),
});

// The wide-viewport panel's class list. Only read when !isNarrow (see
// summaryDetailsProps); narrow mode presents through overlay-sheet instead.
const resolvedDetailsClasses = computed(() =>
	cn(
		"fixed z-50 w-screen rounded-md border p-4 shadow-lg",
		"border-border bg-surface backdrop-blur-lg",
		"max-w-lg",
		"top-[var(--floating-details-top)] bottom-[var(--floating-details-bottom)]",
		"inset-s-[var(--floating-details-inline-start)] inset-e-[var(--floating-details-inline-end)]",
		computedPlacement.value === "above" ? "reveal-fade-up" : "reveal-fade-down",
		"mbs-0",
		placementClasses.value,
		{ invisible: isPositioning.value },
		props.detailsClasses,
	),
);

// Dropdowns used fixed positioning to avoid any interaction with overflow.
const resolvedDetailsStyle = computed(() => {
	// Re-read the trigger bounds when positioning updates after scroll or
	// resize, since getBoundingClientRect() is not reactive.
	void positioningTick.value;

	// The disclosure trigger used as the alignment anchor.
	const summaryElement = summaryElementRef.value;

	if (!summaryElement) {
		return {};
	}

	// The trigger bounds used to place the panel.
	const summaryRectangle = summaryElement.getBoundingClientRect();
	// Whether the trigger uses right-to-left layout.
	const isRightToLeft = getComputedStyle(summaryElement).direction === "rtl";
	// Whether the panel aligns to the logical start edge.
	const isStart = computedAlign.value === "start";
	// Whether alignment places the panel at the right edge.
	const isAlignedToRight = isStart ? isRightToLeft : !isRightToLeft;

	// The horizontal position for the chosen alignment edge.
	const offset = isAlignedToRight
		? window.innerWidth - summaryRectangle.right
		: summaryRectangle.left;

	// The placement styles applied to the floating panel.
	const horizontalStyle = {
		"--floating-details-inline-start": isStart ? `${offset}px` : undefined,
		"--floating-details-inline-end": isStart ? undefined : `${offset}px`,
	};

	if (computedPlacement.value === "above") {
		return {
			...horizontalStyle,
			"--floating-details-bottom": `${window.innerHeight - summaryRectangle.top}px`,
			"--floating-details-top": undefined,
		};
	}

	return {
		...horizontalStyle,
		"--floating-details-bottom": undefined,
		"--floating-details-top": `${summaryRectangle.bottom}px`,
	};
});

// The summary and panel props forwarded to summary-details.
const summaryDetailsProps = computed(() => ({
	...attrs,
	class: cn(attrs.class),
	closeWithEscape: !isNarrow.value && props.closeWithEscape,
	detailsClasses: isNarrow.value ? "mbs-0" : resolvedDetailsClasses.value,
	summaryClasses: props.summaryClasses,
	style: [attrs.style, !isNarrow.value && resolvedDetailsStyle.value],
}));

// Dismiss the wide floating panel when clicking outside its content.
onClickOutside(
	contentElementRef,
	() => {
		if (!isNarrow.value && isOpen.value && props.closeWithClickOutside) {
			closeFloatingPanel();
		}
	},
	{ ignore: [summaryElementRef] },
);

/**
 * Open the details element and let the presentation watcher activate the
 * appropriate surface.
 */
function handleOpen() {
	isOpen.value = true;

	if (!isNarrow.value) {
		handleFloatingOpen();
	}
}

/**
 * Close the details element and let the presentation watcher stop positioning.
 */
function handleClose() {
	isOpen.value = false;
}

/**
 * Close the owning details element after a user-initiated sheet dismissal.
 */
function handleDismiss() {
	isOpen.value = false;

	closeDetails();

	summaryElementRef.value?.focus?.();
}

/**
 * Close the floating panel.
 */
function closeFloatingPanel() {
	isOpen.value = false;

	closeDetails();
}

/**
 * Dismiss the modal presentation after a navigation link is activated.
 *
 * @param  {MouseEvent}  event
 *     The click event bubbling from the sheet.
 */
function handleSheetClick(event) {
	if (!(event.target instanceof Element) || !event.target.closest("a[href]")) {
		return;
	}

	handleDismiss();
}

/**
 * Open the details element.
 */
function openDetails() {
	callComponentMethod(summaryDetailsReference.value, "openDetails");
}

/**
 * Close the details element.
 */
function closeDetails() {
	callComponentMethod(summaryDetailsReference.value, "closeDetails");
}

defineExpose({
	closeDetails,
	openDetails,
});
</script>
